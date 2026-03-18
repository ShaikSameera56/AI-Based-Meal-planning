"use client";

import { ReactNode } from "react";
import { AuthProvider } from "@/context/auth-context";

type Props = {
  children: ReactNode;
};

export function AuthProviderWrapper({ children }: Props) {
  return <AuthProvider>{children}</AuthProvider>;
}