"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Upload, X, Plus, Search } from "lucide-react";
import { toast } from "sonner";

type Props = {
  existingIngredients: string[];
  onIngredientsChange: (ingredients: string[]) => void;
  manualIngredients: string[];
  onManualIngredientsChange: (ingredients: string[]) => void;
};

export default function IngredientsUploader({
  existingIngredients,
  onIngredientsChange,
  manualIngredients,
  onManualIngredientsChange,
}: Props) {
  const [manualIngredient, setManualIngredient] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const uploadClick = () => fileInputRef.current?.click();

  const fileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("File must be an image");
      return;
    }

    setUploadedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeUpload = () => {
    if (preview) URL.revokeObjectURL(preview);
    setUploadedFile(null);
    setPreview(null);
    // Reset file input so same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const analyzeImage = async () => {
    if (!uploadedFile) return;

    setIsAnalyzing(true);

    try {
      const formData = new FormData();
      formData.append("file", uploadedFile);

      console.log("📸 Sending image for analysis:", uploadedFile.name, uploadedFile.type);

      const res = await fetch("/api/identify-ingredients", {
        method: "POST",
        body: formData,
        // ✅ Do NOT set Content-Type manually — fetch sets multipart boundary automatically
      });

      // ✅ Always read raw text first so we can debug non-JSON responses
      const rawText = await res.text();
      console.log("📥 Response status:", res.status);
      console.log("📥 Response body:", rawText);

      // ✅ Safely parse JSON
      let data: any;
      try {
        data = JSON.parse(rawText);
      } catch {
        console.error("❌ Non-JSON response from server:", rawText.slice(0, 300));
        toast.error(`Server error: ${rawText.slice(0, 100)}`);
        return;
      }

      if (!res.ok) {
        // HTTP error (4xx, 5xx)
        const errorMsg = data?.error || data?.detail || `Request failed (${res.status})`;
        console.error("❌ API error:", errorMsg);
        toast.error(errorMsg);
        return;
      }

      if (data.success && Array.isArray(data.ingredients) && data.ingredients.length > 0) {
        const merged = [...new Set([...existingIngredients, ...data.ingredients])];
        onIngredientsChange(merged);
        toast.success(`Detected ${data.ingredients.length} ingredient(s): ${data.ingredients.slice(0, 3).join(", ")}${data.ingredients.length > 3 ? "..." : ""}`);
      } else {
        // ✅ Show the actual backend error if present
        const reason = data?.error || data?.detail || "No ingredients could be detected in this image";
        console.warn("⚠️ No ingredients:", data);
        toast.error(reason);
      }
    } catch (err) {
      // ✅ Network-level failure (no response at all)
      console.error("❌ analyzeImage fetch error:", err);
      toast.error("Could not reach the server. Is the backend running?");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const addIngredient = () => {
    const value = manualIngredient.trim().toLowerCase();

    if (!value) return;

    if (existingIngredients.includes(value) || manualIngredients.includes(value)) {
      toast.error("Ingredient already exists");
      return;
    }

    onManualIngredientsChange([...manualIngredients, value]);
    setManualIngredient("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addIngredient();
    }
  };

  const removeIngredient = (ingredient: string) => {
    if (manualIngredients.includes(ingredient)) {
      onManualIngredientsChange(manualIngredients.filter((i) => i !== ingredient));
    } else {
      onIngredientsChange(existingIngredients.filter((i) => i !== ingredient));
    }
  };

  const allIngredients = [...existingIngredients, ...manualIngredients];

  return (
    <div className="space-y-6 text-white">
      {/* Upload Button */}
      <Button onClick={uploadClick} disabled={isAnalyzing}>
        <Upload className="mr-2 h-4 w-4" />
        Upload Image
      </Button>

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept="image/*"
        onChange={fileChange}
      />

      {/* Image Preview */}
      {preview && (
        <div className="relative w-28 h-28">
          <img
            src={preview}
            alt="Uploaded ingredient preview"
            className="object-cover w-full h-full rounded"
          />
          <button
            onClick={removeUpload}
            className="absolute -top-2 -right-2 bg-red-500 rounded-full p-0.5"
            aria-label="Remove image"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Analyze Button */}
      {uploadedFile && (
        <Button onClick={analyzeImage} disabled={isAnalyzing}>
          {isAnalyzing ? (
            <>
              <Loader2 className="animate-spin mr-2 h-4 w-4" />
              Analyzing...
            </>
          ) : (
            <>
              <Search className="mr-2 h-4 w-4" />
              Analyze Image
            </>
          )}
        </Button>
      )}

      {/* Manual Ingredient Input */}
      <div className="flex gap-2">
        <Input
          value={manualIngredient}
          onChange={(e) => setManualIngredient(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add ingredient manually"
        />
        <Button onClick={addIngredient} disabled={!manualIngredient.trim()}>
          <Plus className="mr-2 h-4 w-4" />
          Add
        </Button>
      </div>

      {/* Ingredients List */}
      {allIngredients.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {allIngredients.map((item) => (
            <div
              key={item}
              className="bg-gray-600 px-3 py-1 rounded flex items-center gap-1 text-sm"
            >
              {item}
              <X
                className="h-3 w-3 cursor-pointer hover:text-red-400 transition-colors"
                onClick={() => removeIngredient(item)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}