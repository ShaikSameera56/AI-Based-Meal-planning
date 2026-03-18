"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAuth } from "@/context/auth-context";

import { UserIcon, LogOut, LogIn } from "lucide-react"

export function Navbar() {

  const { user, signOut } = useAuth();
  const pathname = usePathname()

  // Hide navbar on authentication pages
  if (pathname?.startsWith("/login") || pathname?.startsWith("/auth")) {
    return null
  }

  const navLink = (href: string, label: string) => (
    <Link
      href={href}
      className={cn(
        "text-sm transition-colors",
        pathname === href
          ? "font-semibold text-blue-600"
          : "text-gray-400 hover:text-white"
      )}
    >
      {label}
    </Link>
  )

  return (
    <nav className="border-b border-gray-700 bg-gray-900 px-4 py-3 text-white">

      <div className="container mx-auto flex items-center justify-between">

        {/* Left side */}
        <div className="flex items-center gap-6">

          <Link href="/" className="text-xl font-bold">
            Meal Planner
          </Link>

          <div className="hidden md:flex items-center gap-4">
            {navLink("/", "Home")}
            {navLink("/meal-plan/create", "Create Plan")}
            {navLink("/meal-plan/saved", "Saved Plans")}
          </div>

        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">

          {user ? (
            <>
              <div className="flex items-center text-sm text-gray-300">
                <UserIcon className="mr-1 h-4 w-4" />
                {user?.email}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={signOut}
                className="flex items-center gap-1"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              size="sm"
              asChild
              className="flex items-center gap-1"
            >
              <Link href="/login">
                <LogIn className="h-4 w-4" />
                Login
              </Link>
            </Button>
          )}

        </div>

      </div>

    </nav>
  )
}