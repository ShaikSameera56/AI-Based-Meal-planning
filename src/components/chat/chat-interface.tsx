"use client";

import React, { useState, useRef, useEffect } from "react";
import { SendIcon, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import KeyMarkdown from "@/components/utils/key-markdown";
import { getSavedMealPlanCount } from "@/lib/meal-plan";

type Message = {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: string;
};

type ChatInterfaceProps = {
  initialMessage?: string;
  ingredients?: string[];
  dietaryRestrictions?: string[];
  allergies?: string[];
  proteinTarget?: number;
};

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  initialMessage,
  ingredients = [],
  dietaryRestrictions = [],
  allergies = [],
  proteinTarget,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingMealPlan, setSavingMealPlan] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Ensure user ID exists
  const getUserId = (): string => {
  let userId = localStorage.getItem("mealplan_user_id");

  if (!userId) {
    userId = uuidv4();
    localStorage.setItem("mealplan_user_id", userId);
  }

  return userId as string;
};

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Send initial request
  const hasInitialized = useRef(false);

useEffect(() => {
  if (initialMessage && !hasInitialized.current) {
    hasInitialized.current = true;
    handleInitialMessage();
  }
}, [initialMessage]);

  const handleInitialMessage = async () => {
    setLoading(true);

    try {
      const userId = getUserId();

      const userMessage: Message = {
        id: uuidv4(),
        content: `
Ingredients: ${ingredients.length ? ingredients.join(", ") : "None provided"}

Dietary Restrictions: ${
          dietaryRestrictions.length ? dietaryRestrictions.join(", ") : "None"
        }

Allergy Information: ${allergies.length ? allergies.join(", ") : "None"}

Daily Protein Target: ${proteinTarget || "Not specified"} grams
        `,
        role: "user",
        timestamp: new Date().toISOString(),
      };

      setMessages([userMessage]);

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: `
                  Generate a weekly meal plan with:

                  Ingredients: ${ingredients.join(", ") || "None"}
                  Dietary Restrictions: ${dietaryRestrictions.join(", ") || "None"}
                  Allergies: ${allergies.join(", ") || "None"}
                  Protein Target: ${proteinTarget || "Not specified"}`,
          user_id: userId,
          ingredients,
          dietaryRestrictions,
          allergies,
          proteinTarget,
          is_initial_message: true,
        }),
      });

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          id: uuidv4(),
          content: data.message,
          role: "assistant",
          timestamp: data.timestamp || new Date().toISOString(),
        },
      ]);
    } catch (error) {
      console.error("Initial chat error:", error);

      setMessages((prev) => [
        ...prev,
        {
          id: uuidv4(),
          content: "Failed to generate meal plan.",
          role: "assistant",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userId = getUserId();

    const userMessage: Message = {
      id: uuidv4(),
      content: input,
      role: "user",
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: input,
          user_id: userId,
          is_initial_message: false,
        }),
      });

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          id: uuidv4(),
          content: data.message,
          role: "assistant",
          timestamp: data.timestamp || new Date().toISOString(),
        },
      ]);
    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => [
        ...prev,
        {
          id: uuidv4(),
          content: "Error processing message.",
          role: "assistant",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMealPlan = async () => {
  const lastAssistantMessage = [...messages]
    .reverse()
    .find((m) => m.role === "assistant");

  if (!lastAssistantMessage) {
    toast.error("Generate a meal plan first before saving.");
    return;
  }

  setSavingMealPlan(true);

  try {
    const userId = getUserId();
    const existingPlans = await getSavedMealPlanCount(userId);
    const planName = `Meal Plan #${existingPlans + 1}`;

    console.log("💾 Saving meal plan:", planName);
    console.log("   Content length:", lastAssistantMessage.content.length);

    const saveResponse = await fetch("/api/save-meal-plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mealPlanContent: lastAssistantMessage.content,
        userId,
        planName,
      }),
    });

    // Log the raw response before parsing so you can see exactly what came back
    const rawText = await saveResponse.text();
    console.log("📥 Save response status:", saveResponse.status);
    console.log("📥 Save response body:", rawText);

    let saveData: any;
    try {
      saveData = JSON.parse(rawText);
    } catch {
      throw new Error(`Server returned non-JSON response: ${rawText.slice(0, 200)}`);
    }

    if (!saveResponse.ok || !saveData.success) {
      throw new Error(
        saveData?.error
        ?? saveData?.message
        ?? saveData?.details
        ?? `Save failed with status ${saveResponse.status}`
      );
    }

    toast.success(`Meal plan saved as "${planName}"`);
    setMessages((prev) => [
      ...prev,
      {
        id: uuidv4(),
        content: `✅ Meal plan saved as **"${planName}"**`,
        role: "assistant",
        timestamp: new Date().toISOString(),
      },
    ]);

  } catch (error) {
    console.error("Save error:", error);
    toast.error(error instanceof Error ? error.message : "Failed to save meal plan");
  } finally {
    setSavingMealPlan(false);
  }
};

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] bg-gray-800 text-white rounded-lg overflow-hidden">
      <div className="p-4 flex justify-between items-center border-b border-gray-700">
        <div>
          <h2 className="text-xl font-bold">Meal Plan Assistant</h2>
          <p className="text-sm text-gray-300">
            Ask questions about your meal plan
          </p>
        </div>

        <Button
          size="sm"
          onClick={handleSaveMealPlan}
          disabled={savingMealPlan || loading || !messages.length}
        >
          {savingMealPlan ? "Saving..." : "Save Meal Plan"}
        </Button>
      </div>

      <div className="flex-1 p-4 overflow-y-auto">
        {messages.map((msg) => (
          <div key={msg.id} className="mb-4">
            <div
              className={`p-3 rounded-lg max-w-[85%] ${
                msg.role === "user"
                  ? "bg-blue-600 ml-auto"
                  : "bg-gray-700 mr-auto"
              }`}
            >
              <KeyMarkdown content={msg.content} />
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2">
            <Loader2 className="animate-spin w-4 h-4" />
            Generating response...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-700 flex gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type message..."
          className="flex-1 p-3 bg-gray-700 rounded-lg resize-none"
        />

        <button
          onClick={handleSend}
          disabled={!input.trim() || loading}
          className="bg-blue-600 p-3 rounded-lg"
        >
          <SendIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;