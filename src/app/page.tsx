import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";

import {
ArrowRight,
Camera,
Utensils,
ChefHat,
BarChart3
} from "lucide-react";

export default function HomePage() {

return (

<div className="flex min-h-screen flex-col bg-linear-to-b from-gray-900 to-slate-800 text-white">


{/* NAVBAR */}

<nav className="sticky top-0 z-50 border-b border-gray-800 bg-gray-900/90 backdrop-blur">

<div className="container mx-auto flex items-center justify-between px-6 py-4">

<div className="flex items-center gap-2 text-2xl font-bold">

<div className="rounded-lg bg-linear-to-r from-blue-600 to-emerald-600 p-1">
<Utensils size={22}/>
</div>

<span>AI Chef Mate</span>

</div>


<div className="flex items-center gap-4">

<Button asChild size="sm">
<Link href="/auth/login">Sign In</Link>
</Button>

<Button asChild size="sm" className="bg-linear-to-r from-blue-600 to-emerald-600">
<Link href="/auth/register">Get Started</Link>
</Button>

</div>

</div>

</nav>


{/* HERO */}

<header className="relative overflow-hidden py-24">

<div className="container mx-auto px-6 text-center">

<h1 className="text-5xl font-bold sm:text-6xl">

Create a Meal Plan

<span className="block mt-3 bg-linear-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">

Tailored For You

</span>

</h1>

<p className="mt-6 text-lg text-gray-300 max-w-xl mx-auto">

Plan delicious and nutritious meals using AI.  
Upload ingredients, set preferences, and get personalized meal plans.

</p>

<Button
asChild
size="lg"
className="mt-8 bg-linear-to-r from-blue-600 to-emerald-600"
>

<Link href="/auth/register" className="flex items-center gap-2">

Get Started
<ArrowRight size={18}/>

</Link>

</Button>

</div>

</header>


{/* FEATURES */}

<section className="py-20 bg-gray-800">

<div className="container mx-auto px-6">

<h2 className="text-center text-3xl font-bold sm:text-4xl">

Key Features

</h2>

<p className="text-center text-gray-300 mt-4 mb-14 max-w-xl mx-auto">

AI-powered meal planning and nutrition tracking designed to simplify healthy eating.

</p>


<div className="grid md:grid-cols-3 gap-10">


{/* FEATURE 1 */}

<div className="bg-gray-700 p-8 rounded-xl border border-gray-600">

<div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-linear-to-r from-blue-500 to-emerald-500">

<Camera size={20}/>

</div>

<h3 className="text-xl font-semibold mb-2">

Ingredient Recognition

</h3>

<p className="text-gray-300">

Upload ingredient images and our AI detects them automatically to build meal plans.

</p>

</div>


{/* FEATURE 2 */}

<div className="bg-gray-700 p-8 rounded-xl border border-gray-600">

<div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-linear-to-r from-emerald-500 to-teal-500">

<ChefHat size={20}/>

</div>

<h3 className="text-xl font-semibold mb-2">

Personalized Meal Plans

</h3>

<p className="text-gray-300">

AI generates weekly meal plans based on your ingredients and dietary goals.

</p>

</div>


{/* FEATURE 3 */}

<div className="bg-gray-700 p-8 rounded-xl border border-gray-600">

<div className="mb-5 flex h-12 w-12 items-center justify-center rounded-lg bg-linear-to-r from-indigo-500 to-blue-500">

<BarChart3 size={20}/>

</div>

<h3 className="text-xl font-semibold mb-2">

Nutrition Tracking

</h3>

<p className="text-gray-300">

Track calories and macros easily by analyzing your food images.

</p>

</div>


</div>

</div>

</section>


{/* HOW IT WORKS */}

<section className="py-20 bg-linear-to-br from-gray-700 to-slate-800">

<div className="container mx-auto px-6">

<h2 className="text-center text-3xl font-bold sm:text-4xl">

How It Works

</h2>

<p className="text-center text-gray-300 mt-4 mb-14 max-w-xl mx-auto">

Three simple steps to generate your AI meal plan.

</p>


<div className="grid md:grid-cols-3 gap-8 text-center">


<div>

<div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-xl font-bold">

1

</div>

<h3 className="font-semibold text-lg">

Add Ingredients

</h3>

<p className="text-gray-300">

Upload images or type ingredients manually.

</p>

</div>


<div>

<div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-xl font-bold">

2

</div>

<h3 className="font-semibold text-lg">

Set Preferences

</h3>

<p className="text-gray-300">

Choose dietary restrictions and nutrition goals.

</p>

</div>


<div>

<div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-xl font-bold">

3

</div>

<h3 className="font-semibold text-lg">

Generate Meal Plan

</h3>

<p className="text-gray-300">

Get a weekly meal plan optimized by AI.

</p>

</div>


</div>

</div>

</section>


{/* CTA */}

<section className="py-16 bg-linear-to-r from-blue-800 to-emerald-800">

<div className="container mx-auto px-6 text-center">

<h2 className="text-3xl font-bold">

Ready to transform your meal planning?

</h2>

<p className="mt-4 mb-8 text-gray-200">

Start generating AI-powered meal plans today.

</p>


<Button
asChild
size="lg"
className="bg-linear-to-r from-blue-600 to-emerald-600"
>

<Link href="/auth/register" className="flex items-center gap-2">

Get Started
<ArrowRight size={18}/>

</Link>

</Button>

</div>

</section>

</div>

);
}