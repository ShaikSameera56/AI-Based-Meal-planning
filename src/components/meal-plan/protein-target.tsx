"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";

type Props = {
  onTargetChange: (grams: number) => void;
  initialTarget?: number;
};

export default function ProteinTarget({
  onTargetChange,
  initialTarget = 100,
}: Props) {
  const [value, setValue] = useState(
    Math.min(Math.max(initialTarget, 1), 200)
  );

  const [inputValue, setInputValue] = useState(value.toString());

  useEffect(() => {
    onTargetChange(value);
  }, [value, onTargetChange]);

  const updateValue = (val: number) => {
    if (val < 1) return;

    if (val > 200) {
      toast.warning("Maximum protein target is 200g");
      val = 200;
    }

    setValue(val);
    setInputValue(val.toString());
  };

  return (
    <div className="space-y-4 text-white">
      <Label>Daily Protein Target (g)</Label>

      <div className="flex items-center gap-4">
        <Input
          type="number"
          min="1"
          max="200"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            const n = parseInt(e.target.value);
            if (!isNaN(n)) updateValue(n);
          }}
          className="w-20"
        />

        <Slider
          min={1}
          max={200}
          step={5}
          value={[value]}
          onValueChange={(v) => updateValue(v[0])}
        />
      </div>

      <p className="text-sm text-gray-400">
        Recommended: 1.2–2.0g protein per kg body weight.
      </p>
    </div>
  );
}