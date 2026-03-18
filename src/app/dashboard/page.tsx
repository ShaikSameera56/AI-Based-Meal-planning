import Link from "next/link";
import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import LogoutButton from "@/components/auth/logout-button";
import { Utensils } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-linear-to-b from-gray-900 to-slate-800 text-white">

      <div className="container mx-auto px-6 py-10">

        {/* Header */}
        <div className="flex justify-between items-center mb-12 border-b border-gray-700 pb-4">

          <div className="flex items-center">
            <div className="rounded-lg bg-linear-to-r from-blue-600 to-emerald-600 p-1 mr-2">
              <Utensils size={22} />
            </div>
            <h1 className="text-3xl font-bold">AI Chef Mate</h1>
          </div>

          <LogoutButton className="bg-linear-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 px-4 py-2 text-base" />

        </div>

        {/* Dashboard Cards */}
        <div className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto">

          {/* Create Meal Plan */}
          <Card className="flex flex-col border-gray-700 bg-gray-800/80 shadow-lg">

            <CardHeader>
              <CardTitle className="text-2xl">Create Meal Plan</CardTitle>

              <CardDescription className="text-gray-300">
                Generate a personalized meal plan based on your ingredients and preferences.
              </CardDescription>
            </CardHeader>

            <CardContent className="grow">
              <p className="text-gray-300">
                Upload ingredient photos or list them manually,
                add your preferences, and get a custom meal plan.
              </p>
            </CardContent>

            <CardFooter>
              <Button
                asChild
                className="w-full bg-linear-to-r from-blue-600 to-emerald-600"
              >
                <Link href="/meal-plan/create">
                  Create New Meal Plan
                </Link>
              </Button>
            </CardFooter>

          </Card>

          {/* Saved Meal Plans */}
          <Card className="flex flex-col border-gray-700 bg-gray-800/80 shadow-lg">

            <CardHeader>
              <CardTitle className="text-2xl">My Meal Plans</CardTitle>

              <CardDescription className="text-gray-300">
                View and manage your saved meal plans.
              </CardDescription>
            </CardHeader>

            <CardContent className="grow">
              <p className="text-gray-300">
                Access previously generated meal plans, modify them,
                or create new ones.
              </p>
            </CardContent>

            <CardFooter>
              <Button
                asChild
                className="w-full bg-linear-to-r from-blue-600 to-emerald-600"
              >
                <Link href="/meal-plan/saved">
                  View Saved Meal Plans
                </Link>
              </Button>
            </CardFooter>

          </Card>

          {/* Nutrition Tracker */}
          <Card className="flex flex-col border-gray-700 bg-gray-800/80 shadow-lg">

            <CardHeader>
              <CardTitle className="text-2xl">Track Nutrition</CardTitle>

              <CardDescription className="text-gray-300">
                Monitor your daily nutrition intake.
              </CardDescription>
            </CardHeader>

            <CardContent className="grow">
              <p className="text-gray-300">
                Upload food photos to detect calories and macros,
                and track your daily nutrition.
              </p>
            </CardContent>

            <CardFooter>
              <Button
                asChild
                className="w-full bg-linear-to-r from-blue-600 to-emerald-600"
              >
                <Link href="/nutrition/tracker">
                  Track Nutrition
                </Link>
              </Button>
            </CardFooter>

          </Card>

        </div>
      </div>
    </div>
  );
}