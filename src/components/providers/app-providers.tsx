"use client";

import { ReactNode } from "react";

import { AuthProvider } from "@/context/auth-context";
import { MealPlanProvider } from "@/context/meal-plan-context";

import { Toaster } from "@/components/ui/sonner";

type AppProvidersProps = {
  children: ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <AuthProvider>
      <MealPlanProvider>
        {children}

        {/* Global Toast Notifications */}
        <Toaster
          position="top-right"
          richColors
          closeButton
          expand={true}
        />
      </MealPlanProvider>
    </AuthProvider>
  );
}