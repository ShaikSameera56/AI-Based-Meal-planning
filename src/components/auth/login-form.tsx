"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { toast } from "sonner";
import { z } from "zod";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
Form,
FormControl,
FormField,
FormItem,
FormLabel,
FormMessage,
} from "@/components/ui/form";

import { useAuth } from "@/context/auth-context";

const loginSchema = z.object({
email: z.string().email({ message: "Please enter a valid email address" }),
password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {

const router = useRouter();
const { signIn } = useAuth();

const [isLoading, setIsLoading] = useState(false);
const [errorMessage, setErrorMessage] = useState<string | null>(null);

const form = useForm<LoginFormValues>({
resolver: zodResolver(loginSchema),
defaultValues: {
email: "",
password: "",
},
});

const onSubmit = async (data: LoginFormValues) => {

if (isLoading) return;

setIsLoading(true);
setErrorMessage(null);

try {

await signIn(data.email, data.password);

toast.success("Logged in successfully");

router.push("/dashboard");
router.refresh();

} catch (error) {

console.error("Login error:", error);

let message = "Login failed. Please try again.";

if (error instanceof Error) {

if (error.message.includes("Invalid login credentials")) {
message = "Invalid email or password.";
}

else if (error.message.includes("rate limit")) {
message = "Too many attempts. Try again later.";
}

else {
message = error.message;
}

}

setErrorMessage(message);
toast.error(message);

} finally {

setIsLoading(false);

}

};

return (

<div className="w-full max-w-md space-y-6">

<Form {...form}>

<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

<FormField
control={form.control}
name="email"
render={({ field }) => (
<FormItem>
<FormLabel>Email</FormLabel>
<FormControl>
<Input type="email" placeholder="you@example.com" {...field} />
</FormControl>
<FormMessage />
</FormItem>
)}
/>

<FormField
control={form.control}
name="password"
render={({ field }) => (
<FormItem>
<FormLabel>Password</FormLabel>
<FormControl>
<Input type="password" placeholder="********" {...field} />
</FormControl>
<FormMessage />
</FormItem>
)}
/>

<div className="text-center">

<Link
href="/auth/forgot-password"
className="text-sm font-medium text-blue-300 hover:text-blue-200"
>
Forgot your password?
</Link>

</div>

<Button
type="submit"
disabled={isLoading}
className="w-full bg-linear-to-r from-blue-600 to-emerald-600"
>
{isLoading ? "Signing in..." : "Sign In"}
</Button>

{errorMessage && (
<div className="rounded-md border border-red-300 bg-red-100 p-2 text-sm text-red-800">
{errorMessage}
</div>
)}

</form>

</Form>

</div>

);

}