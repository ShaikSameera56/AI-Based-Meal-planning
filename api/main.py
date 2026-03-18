import os
import logging
import base64
import tempfile
import json
import re
import asyncio
from datetime import datetime
from typing import List, Optional, Dict
from threading import Lock
from concurrent.futures import ThreadPoolExecutor

import requests
import torch

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from dotenv import load_dotenv
from pathlib import Path

# ---------------- ENV ----------------

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(env_path)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ---------------- Thread Pool ----------------

executor = ThreadPoolExecutor(max_workers=4)

# ---------------- Embeddings ----------------

from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
logger.info(f"Using device: {device}")

embedding_model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2",
    device=device
)

qdrant = QdrantClient(
    url=os.getenv("QDRANT_URL"),
    api_key=os.getenv("QDRANT_API_KEY"),
    timeout=60
)

qdrant_lock = Lock()

# ---------------- In-memory Conversation Store ----------------

conversation_store: Dict[str, List[dict]] = {}
conversation_store_lock = Lock()
MAX_HISTORY = 10


def get_history(user_id: str) -> List[dict]:
    with conversation_store_lock:
        return list(conversation_store.get(user_id, []))


def append_history(user_id: str, role: str, content: str):
    with conversation_store_lock:
        if user_id not in conversation_store:
            conversation_store[user_id] = []
        conversation_store[user_id].append({"role": role, "content": content})
        if len(conversation_store[user_id]) > MAX_HISTORY:
            conversation_store[user_id] = conversation_store[user_id][-MAX_HISTORY:]


def clear_history(user_id: str):
    with conversation_store_lock:
        conversation_store.pop(user_id, None)


# ---------------- Mistral ----------------

from mistralai import Mistral

mistral_client = Mistral(api_key=os.getenv("MISTRAL_API_KEY"))


# ---------------- CORE RAG PIPELINE ----------------

def vector_search(query: str, limit: int = 8) -> List[dict]:
    print(f"\n{'='*55}")
    print(f"🔍 VECTOR SEARCH")
    print(f"   Query : {query}")

    query_vector = embedding_model.encode(query).tolist()
    print(f"   Embedding dim : {len(query_vector)}")

    with qdrant_lock:
        results = qdrant.query_points(
            collection_name="recipe_data",
            query=query_vector,
            limit=limit
        )

    docs = [point.payload for point in results.points]
    print(f"   Results found : {len(docs)}")

    for i, doc in enumerate(docs):
        name = (
            doc.get("title")
            or doc.get("name")
            or doc.get("recipe_name")
            or "unnamed"
        )
        print(f"   📄 {i+1}. {name}")

    print(f"{'='*55}\n")
    return docs


def format_recipes_for_prompt(docs: List[dict]) -> str:
    if not docs:
        return "No recipes found."

    lines = []
    for i, doc in enumerate(docs, 1):
        title = doc.get("title") or doc.get("name") or f"Recipe {i}"
        ingredients = doc.get("ingredients", "Not specified")
        directions = doc.get("directions", "Not specified")
        lines.append(
            f"Recipe {i}: {title}\n"
            f"  Ingredients: {ingredients}\n"
            f"  Directions: {directions}"
        )
    return "\n\n".join(lines)


def generate_meal_plan(
    user_message: str,
    recipes_text: str,
    conversation_history: List[dict],
    is_initial: bool
) -> str:
    system_prompt = """You are a professional nutritionist AI.
You have been given a set of recipes retrieved from a database.
Your job is to create a personalized 7-day meal plan using ONLY those recipes.

Rules:
- Use ONLY the recipes provided below — do not invent new ones
- Respect all dietary restrictions and allergies
- Meet the protein target if specified
- Each day must have: Breakfast, Lunch, Dinner, and Snacks
- Format the plan clearly day by day (Day 1 through Day 7)
- For each meal, include the recipe name and a one-line description
- If the provided recipes are insufficient for 7 days, repeat suitable ones with variations
- Be specific and helpful — never give a generic response"""

    context_block = f"""
=== RECIPES RETRIEVED FROM DATABASE ===
{recipes_text}
=== END OF RETRIEVED RECIPES ===
"""

    messages = [{"role": "system", "content": system_prompt}]

    if not is_initial and conversation_history:
        for turn in conversation_history[:-1]:
            messages.append({
                "role": turn["role"],
                "content": turn["content"]
            })

    if is_initial:
        user_content = f"""{context_block}

User request:
{user_message}

Please generate a complete 7-day meal plan using the recipes above."""
    else:
        user_content = f"""{context_block}

User follow-up request:
{user_message}

Please update or regenerate the meal plan based on this request and the recipes above."""

    messages.append({"role": "user", "content": user_content})

    print(f"🤖 CALLING MISTRAL")
    print(f"   Messages in context : {len(messages)}")
    print(f"   Recipes in prompt   : {recipes_text.count('Recipe ')}")

    response = mistral_client.chat.complete(
        model="mistral-medium-latest",
        messages=messages,
        max_tokens=2048
    )

    result = response.choices[0].message.content
    print(f"   ✅ Mistral responded ({len(result)} chars)\n")
    return result


def run_rag_pipeline(
    user_message: str,
    conversation_history: List[dict],
    is_initial: bool
) -> tuple[str, int]:
    search_query = user_message

    ingredients_match = re.search(r'Ingredients?:\s*([^\n]+)', user_message, re.IGNORECASE)
    restrictions_match = re.search(r'Dietary Restrictions?:\s*([^\n]+)', user_message, re.IGNORECASE)

    if ingredients_match:
        ingredients_part = ingredients_match.group(1).strip()
        restrictions_part = restrictions_match.group(1).strip() if restrictions_match else ""
        search_query = f"{ingredients_part} {restrictions_part}".strip()
        print(f"📝 Extracted search query: {search_query}")

    docs = vector_search(search_query, limit=8)
    recipes_text = format_recipes_for_prompt(docs)
    meal_plan = generate_meal_plan(
        user_message=user_message,
        recipes_text=recipes_text,
        conversation_history=conversation_history,
        is_initial=is_initial
    )

    return meal_plan, len(docs)


# ---------------- Utility ----------------

def encode_image(path):
    with open(path, "rb") as img:
        return base64.b64encode(img.read()).decode("utf-8")


# ---------------- Ingredient Parsing ----------------

def parse_ingredients(raw: str) -> List[str]:
    """
    Robustly parse ingredients from the vision model response.
    Handles CSV, newline-separated, bullet-pointed, and sentence-style responses.
    """
    logger.info(f"   Parsing raw response: {raw[:200]}")

    # Split on commas, newlines, bullets, dashes
    parts = [i.strip().lower() for i in re.split(r'[,\n•\-–]', raw) if i.strip()]

    # Filter out noise phrases that are not ingredients
    noise_phrases = [
        "here are", "the ingredients", "i can see", "ingredients", "in the image",
        "i identified", "the following", "based on", "the food", "i notice",
        "visible ingredients", "detected", "sure", "certainly"
    ]
    cleaned = []
    for part in parts:
        part = part.strip().strip(".:*").strip()
        if not part:
            continue
        if len(part) > 50:  # skip overly long sentences
            continue
        if any(noise in part for noise in noise_phrases):
            continue
        cleaned.append(part)

    logger.info(f"   Parsed {len(cleaned)} ingredients: {cleaned}")
    return cleaned


# ---------------- Ingredient Detection ----------------

def get_ingredients(image_path: str, mime_type: str = "image/jpeg") -> str:
    """
    Call SambaNova vision API to identify ingredients in an image.
    Returns raw text response from the model.
    """
    base64_image = encode_image(image_path)

    api_key = os.getenv("SAMBANOVA_API_KEY")
    if not api_key:
        raise Exception("SAMBANOVA_API_KEY is not set in environment variables")

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    prompt = (
        "List every food ingredient you can see in this image. "
        "Return ONLY a comma-separated list of ingredient names, nothing else. "
        "Example: tomato, onion, garlic, olive oil"
    )

    data = {
        "model": "Llama-4-Maverick-17B-128E-Instruct",
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:{mime_type};base64,{base64_image}"
                        }
                    }
                ]
            }
        ],
        "max_tokens": 500
    }

    logger.info(f"🔍 Calling SambaNova vision API...")
    logger.info(f"   Image path  : {image_path}")
    logger.info(f"   MIME type   : {mime_type}")
    logger.info(f"   Base64 size : {len(base64_image)} chars")

    response = requests.post(
        "https://api.sambanova.ai/v1/chat/completions",
        headers=headers,
        json=data,
        timeout=30
    )

    logger.info(f"   SambaNova status : {response.status_code}")

    if response.status_code != 200:
        logger.error(f"   SambaNova error  : {response.text}")
        raise Exception(f"SambaNova API error {response.status_code}: {response.text}")

    content = response.json()["choices"][0]["message"]["content"]
    logger.info(f"   Raw model response: {content}")
    return content


# ---------------- Macro Analysis ----------------

def get_macros(food_name: str, image_path: str, mime_type: str = "image/jpeg") -> str:
    base64_image = encode_image(image_path)

    api_key = os.getenv("SAMBANOVA_API_KEY")
    if not api_key:
        raise Exception("SAMBANOVA_API_KEY is not set in environment variables")

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    prompt = f"""You are a nutrition expert. Analyze this food image.
Food item: {food_name}

Respond with ONLY a raw JSON object, no explanation, no markdown, no code fences.
Use exactly these keys:

{{"calories": 0, "protein": 0, "fats": 0, "carbs": 0}}

Fill in realistic values based on a typical single serving."""
    data = {
        "model": "Llama-4-Maverick-17B-128E-Instruct",
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:{mime_type};base64,{base64_image}"
                        }
                    }
                ]
            }
        ],
        "max_tokens": 300
    }

    response = requests.post(
        "https://api.sambanova.ai/v1/chat/completions",
        headers=headers,
        json=data,
        timeout=30
    )

    if response.status_code != 200:
        logger.error(f"SambaNova macro error: {response.text}")
        raise Exception(f"SambaNova API error {response.status_code}: {response.text}")

    return response.json()["choices"][0]["message"]["content"]


# ---------------- FastAPI ----------------

app = FastAPI(title="AI Meal Planner API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------- Models ----------------

class IngredientResponse(BaseModel):
    success: bool
    ingredients: List[str]


class ChatRequest(BaseModel):
    message: str
    user_id: str
    is_initial_message: Optional[bool] = False


class ChatResponse(BaseModel):
    message: str
    timestamp: str
    used_vector_search: bool = True
    recipes_found: int = 0


class SaveMacrosRequest(BaseModel):
    username: str
    meal_name: str
    food_name: str
    calories: float
    proteins: float
    fats: float
    carbs: float
    date_added: Optional[str] = None


# ================================================================
#  DEBUG ROUTES
# ================================================================

@app.get("/debug/qdrant-info")
def debug_qdrant_info():
    try:
        info = qdrant.get_collection("recipe_data")
        return {
            "collection": "recipe_data",
            "total_vectors": info.points_count,
            "vector_size": info.config.params.vectors.size,
            "status": str(info.status),
            "diagnosis": (
                "✅ Collection has data"
                if info.points_count > 0
                else "⚠️ Collection is empty — ingest your recipes first"
            )
        }
    except Exception as e:
        return {"error": str(e)}


@app.get("/debug/vector-search")
def debug_vector_search(query: str = "healthy chicken recipe"):
    try:
        docs = vector_search(query, limit=5)
        return {
            "query": query,
            "total_results": len(docs),
            "diagnosis": (
                "✅ Vector search is working"
                if docs else
                "⚠️ No results — DB may be empty"
            ),
            "results": docs
        }
    except Exception as e:
        return {
            "query": query,
            "total_results": 0,
            "diagnosis": "❌ Vector search failed",
            "error": str(e)
        }


@app.get("/debug/full-pipeline")
def debug_full_pipeline(query: str = "low fat chicken meal"):
    try:
        meal_plan, recipes_found = run_rag_pipeline(
            user_message=query,
            conversation_history=[],
            is_initial=True
        )
        return {
            "query": query,
            "recipes_found": recipes_found,
            "meal_plan_preview": meal_plan[:500] + "..." if len(meal_plan) > 500 else meal_plan,
            "full_meal_plan": meal_plan,
            "diagnosis": "✅ Full pipeline working" if recipes_found > 0 else "⚠️ No recipes found"
        }
    except Exception as e:
        logger.error(f"Pipeline test failed: {e}")
        return {"error": str(e)}


# ================================================================
#  MAIN ROUTES
# ================================================================

@app.get("/")
def root():
    return {"status": "API running", "pipeline": "RAG (Qdrant → Mistral)"}


@app.post("/identify-ingredients", response_model=IngredientResponse)
async def identify_ingredients(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(400, "File must be an image")

    temp_path = None
    try:
        # Preserve real file extension and MIME type
        suffix = os.path.splitext(file.filename or "image.jpg")[1] or ".jpg"
        mime_type = file.content_type or "image/jpeg"

        logger.info(f"📸 identify_ingredients called")
        logger.info(f"   filename    : {file.filename}")
        logger.info(f"   content_type: {mime_type}")
        logger.info(f"   suffix      : {suffix}")

        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp:
            temp.write(await file.read())
            temp_path = temp.name

        logger.info(f"   temp_path   : {temp_path}")

        # Run vision API call in thread pool (it's a blocking HTTP call)
        result = await asyncio.get_event_loop().run_in_executor(
            executor,
            lambda: get_ingredients(temp_path, mime_type)
        )

        # Parse the raw model response into a clean list
        ingredients = parse_ingredients(result)

        if not ingredients:
            logger.warning("   ⚠️ No ingredients parsed from model response")
            return {"success": False, "ingredients": []}

        logger.info(f"   ✅ Returning {len(ingredients)} ingredients")
        return {"success": True, "ingredients": ingredients}

    except Exception as e:
        logger.error(f"❌ identify_ingredients error: {e}")
        raise HTTPException(500, str(e))

    finally:
        # Always clean up temp file
        if temp_path and os.path.exists(temp_path):
            os.unlink(temp_path)


@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    try:
        print(f"\n🚀 CHAT REQUEST")
        print(f"   user_id         : {req.user_id}")
        print(f"   is_initial      : {req.is_initial_message}")
        print(f"   message preview : {req.message[:80]}...")

        if req.is_initial_message:
            clear_history(req.user_id)

        append_history(req.user_id, "user", req.message)
        history = get_history(req.user_id)

        def run_pipeline():
            return run_rag_pipeline(
                user_message=req.message,
                conversation_history=history,
                is_initial=bool(req.is_initial_message)
            )

        meal_plan, recipes_found = await asyncio.get_event_loop().run_in_executor(
            executor, run_pipeline
        )

        print(f"✅ RESPONSE READY")
        print(f"   recipes_found : {recipes_found}")
        print(f"   response len  : {len(meal_plan)} chars\n")

        append_history(req.user_id, "assistant", meal_plan)

        return ChatResponse(
            message=meal_plan,
            timestamp=datetime.now().isoformat(),
            used_vector_search=True,
            recipes_found=recipes_found
        )

    except Exception as e:
        logger.error(f"❌ Chat error: {e}")
        raise HTTPException(500, str(e))


@app.post("/analyze-food-macros")
async def analyze_food_macros(food_name: str = Form(...), file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(400, "File must be an image")

    temp_path = None
    try:
        suffix = os.path.splitext(file.filename or "image.jpg")[1] or ".jpg"
        mime_type = file.content_type or "image/jpeg"

        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp:
            temp.write(await file.read())
            temp_path = temp.name

        result = await asyncio.get_event_loop().run_in_executor(
            executor,
            lambda: get_macros(food_name, temp_path, mime_type)
        )

        logger.info(f"Raw SambaNova response: {result}")

        # Strip markdown code fences if present
        cleaned = re.sub(r"```(?:json)?", "", result).strip()
        logger.info(f"Cleaned response: {cleaned}")

        # Extract JSON object
        json_match = re.search(r'\{[\s\S]*\}', cleaned)
        if not json_match:
            logger.error(f"No JSON found in response: {cleaned}")
            raise HTTPException(500, "Model did not return valid JSON")

        macros_raw = json.loads(json_match.group())
        logger.info(f"Parsed macros: {macros_raw}")

        # Normalize keys — model sometimes returns "protein" vs "proteins"
        macros = {
            "calories": int(macros_raw.get("calories") or 0),
            "proteins": int(macros_raw.get("proteins") or macros_raw.get("protein") or 0),
            "fats":     int(macros_raw.get("fats") or macros_raw.get("fat") or 0),
            "carbs":    int(macros_raw.get("carbs") or macros_raw.get("carbohydrates") or 0),
        }

        # If all zeros, something went wrong
        if all(v == 0 for v in macros.values()):
            logger.warning("All macros are zero — model may not have recognized the food")
            raise HTTPException(422, "Could not detect nutrition data. Try a clearer image.")

        return {"success": True, "macros": macros}

    except HTTPException:
        raise
    except json.JSONDecodeError as e:
        logger.error(f"JSON parse error: {e} — raw: {result}")
        raise HTTPException(500, "Failed to parse nutrition data from model response")
    except Exception as e:
        logger.error(f"analyze_food_macros error: {e}")
        raise HTTPException(500, str(e))

    finally:
        if temp_path and os.path.exists(temp_path):
            os.unlink(temp_path)


@app.post("/save-macros")
async def save_macros(request: SaveMacrosRequest):
    payload = request.dict()
    if not payload["date_added"]:
        payload["date_added"] = datetime.now().date().isoformat()
    payload["calories"] = int(round(payload.get("calories") or 0))
    payload["proteins"] = int(round(payload.get("proteins") or 0))
    payload["fats"] = int(round(payload.get("fats") or 0))
    payload["carbs"] = int(round(payload.get("carbs") or 0))
    
 
    logger.info(f"💾 save_macros called for user: {payload.get('username')}")
    logger.info(f"   meal: {payload.get('meal_name')} / {payload.get('food_name')}")
    logger.info(f"   calories: {payload.get('calories')}, proteins: {payload.get('proteins')}")
 
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_ANON_KEY")
 
    if not supabase_url or not supabase_key:
        logger.error("❌ SUPABASE_URL or SUPABASE_ANON_KEY is not set")
        raise HTTPException(500, "Supabase credentials not configured")
 
    def do_save():
        return requests.post(
            f"{supabase_url}/rest/v1/saved_macros",
            headers={
                "apikey": supabase_key,
                "Authorization": f"Bearer {supabase_key}",  # ✅ required for RLS
                "Content-Type": "application/json",
                "Prefer": "return=minimal",
            },
            json=payload
        )
 
    response = await asyncio.get_event_loop().run_in_executor(executor, do_save)
 
    logger.info(f"   Supabase status: {response.status_code}")
 
    if response.status_code >= 400:
        logger.error(f"   ❌ Supabase error: {response.text}")
        raise HTTPException(response.status_code, f"Supabase error: {response.text}")
 
    logger.info(f"   ✅ Macro saved successfully")
    return {"success": True}

@app.delete("/chat/history/{user_id}")
def clear_chat_history(user_id: str):
    clear_history(user_id)
    return {"success": True, "user_id": user_id}




@app.get("/get-user-macros/{username}")
async def get_user_macros(username: str, date: Optional[str] = None):
    """
    Fetch saved macros for a user, optionally filtered by date.
    Called by: /api/get-user-macros/[username]/route.ts
    """
    try:
        if not username:
            raise HTTPException(400, "Username is required")

        filters = f"username=eq.{username}"
        if date:
            filters += f"&date_added=eq.{date}"



        params={
            "select": "id,username,meal_name,food_name,calories,proteins,fats,carbs,date_added",
            "username": f"eq.{username}",
            "order": "date_added.desc",
        }

        if date:
            params["date_added"] = f"eq.{date}"
        
        response = requests.get(
            f"{os.getenv('SUPABASE_URL')}/rest/v1/saved_macros",
            headers={
                "apikey": os.getenv("SUPABASE_ANON_KEY"),
                "Authorization": f"Bearer {os.getenv('SUPABASE_ANON_KEY')}",
                "Content-Type": "application/json",
            },
            params=params
        )


        if response.status_code != 200:
            logger.error(f"Supabase error fetching macros: {response.text}")
            raise HTTPException(response.status_code, "Failed to fetch macros")

        macros = response.json()
        return {"success": True, "macros": macros}

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ get_user_macros error: {e}")
        raise HTTPException(500, str(e))


@app.get("/get-user-weekly-macros/{username}")
async def get_user_weekly_macros(username: str):
    """
    Fetch and aggregate the last 7 days of macros for a user.
    Called by: /api/get-user-weekly-macros/[username]/route.ts
    """
    try:
        if not username:
            raise HTTPException(400, "Username is required")

        # Calculate date range — last 7 days
        from datetime import timedelta
        today = datetime.now().date()
        week_ago = today - timedelta(days=6)

        response = requests.get(
            f"{os.getenv('SUPABASE_URL')}/rest/v1/saved_macros",
            headers={
                "apikey": os.getenv("SUPABASE_ANON_KEY"),
                "Authorization": f"Bearer {os.getenv('SUPABASE_ANON_KEY')}",
                "Content-Type": "application/json",
            },
            params={
                "select": "*",
                "username": f"eq.{username}",
                "date_added": f"gte.{week_ago.isoformat()}",
                "order": "date_added.desc",
            }
        )

        if response.status_code != 200:
            logger.error(f"Supabase error fetching weekly macros: {response.text}")
            raise HTTPException(response.status_code, "Failed to fetch weekly macros")

        rows = response.json()

        # Aggregate weekly totals
        weekly_totals = {"calories": 0, "proteins": 0, "fats": 0, "carbs": 0}
        daily_summary: dict = {}

        for row in rows:
            date_key = str(row.get("date_added", "unknown"))

            # Weekly totals
            weekly_totals["calories"] += row.get("calories", 0)
            weekly_totals["proteins"] += row.get("proteins", 0)
            weekly_totals["fats"] += row.get("fats", 0)
            weekly_totals["carbs"] += row.get("carbs", 0)

            # Per-day breakdown
            if date_key not in daily_summary:
                daily_summary[date_key] = {
                    "calories": 0, "proteins": 0, "fats": 0, "carbs": 0
                }
            daily_summary[date_key]["calories"] += row.get("calories", 0)
            daily_summary[date_key]["proteins"] += row.get("proteins", 0)
            daily_summary[date_key]["fats"] += row.get("fats", 0)
            daily_summary[date_key]["carbs"] += row.get("carbs", 0)

        # Daily averages (divide by number of days that have data, min 1)
        days_with_data = max(len(daily_summary), 1)
        daily_averages = {
            k: round(v / days_with_data)
            for k, v in weekly_totals.items()
        }

        return {
            "success": True,
            "weekly_totals": weekly_totals,
            "daily_averages": daily_averages,
            "daily_summary": daily_summary,
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ get_user_weekly_macros error: {e}")
        raise HTTPException(500, str(e))

@app.get("/health")
def health():
    return {
        "status": "healthy",
        "pipeline": "RAG (Qdrant → Mistral) — no CrewAI",
        "device": str(device),
        "active_conversations": len(conversation_store),
        "timestamp": datetime.now().isoformat()
    }

@app.delete("/delete-macro/{macro_id}")
async def delete_macro(macro_id: int):
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_ANON_KEY")

    if not supabase_url or not supabase_key:
        raise HTTPException(500, "Supabase credentials not configured")

    def do_delete():
        return requests.delete(
            f"{supabase_url}/rest/v1/saved_macros",
            headers={
                "apikey": supabase_key,
                "Authorization": f"Bearer {supabase_key}",
                "Content-Type": "application/json",
            },
            params={"id": f"eq.{macro_id}"}
        )

    response = await asyncio.get_event_loop().run_in_executor(executor, do_delete)

    logger.info(f"Delete macro {macro_id} — Supabase status: {response.status_code}")

    if response.status_code >= 400:
        logger.error(f"Supabase delete error: {response.text}")
        raise HTTPException(response.status_code, f"Supabase error: {response.text}")

    return {"success": True}


    