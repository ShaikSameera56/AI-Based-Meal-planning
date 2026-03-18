import { Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function NutritionTrackerLoading() {
  return (
    <div className="container mx-auto px-4 py-8 animate-pulse">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Nutrition Tracker</h1>
        <div className="w-24 h-10 rounded-md bg-gray-700" />
      </div>

      <div className="grid gap-6 md:grid-cols-3 mb-8">

        {/* Weekly Summary */}
        <Card className="md:col-span-2 bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Weekly Nutrition Summary</CardTitle>
            <CardDescription>Your nutritional intake for the past week</CardDescription>
          </CardHeader>

          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              {["Calories", "Protein", "Carbs", "Fat"].map((item) => (
                <div key={item} className="rounded-lg border border-gray-700 p-4 text-center">
                  <p className="text-sm text-gray-400">{item}</p>
                  <div className="h-8 w-16 bg-gray-700 mx-auto my-2 rounded" />
                  <p className="text-xs text-gray-500">
                    {item === "Calories" ? "kcal" : "grams"}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Today's Meals */}
        <Card className="md:row-span-2 bg-gray-800 border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-white">Today's Meals</CardTitle>
              <CardDescription>Your food intake for today</CardDescription>
            </div>
            <div className="w-28 h-9 bg-gray-700 rounded-md" />
          </CardHeader>

          <CardContent>
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-white" />
            </div>
          </CardContent>
        </Card>

        {/* Daily Summary */}
        <Card className="md:col-span-2 bg-gray-800 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Daily Nutrition Summary</CardTitle>
            <CardDescription>Your nutritional intake for today</CardDescription>
          </CardHeader>

          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              {["Calories", "Protein", "Carbs", "Fat"].map((item) => (
                <div key={item} className="rounded-lg border border-gray-700 p-4 text-center">
                  <p className="text-sm text-gray-400">{item}</p>
                  <div className="h-8 w-16 bg-gray-700 mx-auto my-2 rounded" />
                  <p className="text-xs text-gray-500">
                    {item === "Calories" ? "kcal" : "grams"}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}