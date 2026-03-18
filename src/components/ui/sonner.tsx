"use client"

import * as React from "react"
import { Toaster as Sonner } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {

  return (
    <Sonner
      position="top-right"
      expand
      richColors
      toastOptions={{
        classNames: {
          toast:
            "group toast bg-gray-800 border border-gray-700 text-white",
          title: "toast-title font-semibold",
          description: "toast-description text-gray-300",
        },
      }}
      {...props}
    />
  )

}

export { Toaster }