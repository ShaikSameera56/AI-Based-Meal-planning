"use client"

import { useEffect, useState, ReactNode } from "react"

type SuppressHydrationWarningsProps = {
  children: ReactNode
}

/**
 * Prevents hydration mismatches caused by browser extensions
 * or client-only DOM mutations.
 */
export default function SuppressHydrationWarnings({
  children,
}: SuppressHydrationWarningsProps) {

  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return null
  }

  return (
    <div suppressHydrationWarning>
      {children}
    </div>
  )
}