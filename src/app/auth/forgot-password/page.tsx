"use client";

import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { ArrowLeft, Utensils } from "lucide-react";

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

const resetSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type ResetPasswordFormValues = z.infer<typeof resetSchema>;

export default function ForgotPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const { resetPassword } = useAuth();

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: ResetPasswordFormValues) => {
    setIsLoading(true);

    try {
      await resetPassword(data.email);
      setIsSubmitted(true);
      toast.success("Password reset link sent to your email");
    } catch (error: any) {
      console.error("Password reset error:", error);
      toast.error(error?.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-6 bg-linear-to-b from-gray-900 to-slate-800">
      
      {/* Background blur */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-[calc(50%-30rem)] top-0 h-180 -translate-x-1/2 rotate-25 bg-linear-to-tr from-emerald-900/40 to-teal-800/40 opacity-30 blur-3xl"></div>
        <div className="absolute right-[calc(50%-30rem)] top-10 h-160 translate-x-1/2 rotate-15 bg-linear-to-br from-blue-900/40 to-indigo-800/40 opacity-30 blur-3xl"></div>
      </div>

      {/* Back button */}
      <Link
        href="/"
        className="absolute top-8 left-8 text-white hover:text-blue-200 flex items-center gap-2"
      >
        <ArrowLeft size={16} />
        Back to home
      </Link>

      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-white font-bold text-3xl mb-6 flex items-center justify-center">
          <div className="rounded-lg bg-linear-to-r from-blue-600 to-emerald-600 p-1 mr-2">
            <Utensils size={26} />
          </div>
          AI Chef Mate
        </div>

        <div className="border border-gray-700 shadow-xl bg-gray-800/80 text-white rounded-lg p-8">

          {!isSubmitted ? (
            <>
              <div className="text-center mb-6">
                <h1 className="text-3xl font-bold">Reset your password</h1>
                <p className="text-gray-300">
                  Enter your email and we'll send you a reset link.
                </p>
              </div>

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="you@example.com"
                            {...field}
                          />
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
                    {isLoading ? "Sending..." : "Send reset link"}
                  </Button>
                </form>
              </Form>
            </>
          ) : (
            <div className="text-center space-y-4">
              <h1 className="text-3xl font-bold">Check your email</h1>
              <p className="text-gray-300">
                We've sent you a password reset link.
              </p>

              <Button
                onClick={() => setIsSubmitted(false)}
                variant="outline"
                className="mt-4"
              >
                Send again
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}