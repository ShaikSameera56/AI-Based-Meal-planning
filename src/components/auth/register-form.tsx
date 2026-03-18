"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { toast } from "sonner";
import { z } from "zod";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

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

const registerSchema = z
.object({
email: z.string().email({ message: "Please enter a valid email address" }),
password: z.string().min(6, { message: "Password must be at least 6 characters" }),
confirmPassword: z.string(),
})
.refine((data) => data.password === data.confirmPassword, {
message: "Passwords do not match",
path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterForm() {

const router = useRouter();
const { signUp } = useAuth();

const [isLoading, setIsLoading] = useState(false);
const [errorMessage, setErrorMessage] = useState<string | null>(null);

const form = useForm<RegisterFormValues>({
resolver: zodResolver(registerSchema),
defaultValues: {
email: "",
password: "",
confirmPassword: "",
},
});

const onSubmit = async (data: RegisterFormValues) => {

if (isLoading) return;

setIsLoading(true);
setErrorMessage(null);

try {

await signUp(data.email, data.password);

toast.success("Account created successfully!");

router.push("/auth/login");

} catch (error) {

console.error("Registration error:", error);

let message = "Registration failed.";

if (error instanceof Error) {

if (error.message.includes("User already registered")) {
message = "This email is already registered.";
}

else if (error.message.includes("Password")) {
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

<FormField
control={form.control}
name="confirmPassword"
render={({ field }) => (
<FormItem>
<FormLabel>Confirm Password</FormLabel>
<FormControl>
<Input type="password" placeholder="********" {...field} />
</FormControl>
<FormMessage />
</FormItem>
)}
/>

<Button
type="submit"
disabled={isLoading}
className="w-full bg-linear-to-r from-blue-600 to-emerald-600"
>

{isLoading ? "Creating account..." : "Create Account"}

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