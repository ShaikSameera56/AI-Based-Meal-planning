"use client"

import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

export const MealPlanDialog = DialogPrimitive.Root
export const MealPlanDialogTrigger = DialogPrimitive.Trigger
export const MealPlanDialogPortal = DialogPrimitive.Portal
export const MealPlanDialogClose = DialogPrimitive.Close

export const MealPlanDialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (

  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-black/70 backdrop-blur-sm",
      "data-[state=open]:animate-in data-[state=closed]:animate-out",
      className
    )}
    {...props}
  />

))

MealPlanDialogOverlay.displayName = "MealPlanDialogOverlay"

export const MealPlanDialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (

  <MealPlanDialogPortal>

    <MealPlanDialogOverlay />

    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-1/2 top-1/2 z-50 w-full max-w-lg",
        "-translate-x-1/2 -translate-y-1/2",
        "bg-gray-800 text-white border border-gray-700",
        "rounded-lg p-6 shadow-xl",
        className
      )}
      {...props}
    >

      {children}

      <DialogPrimitive.Close
        className="absolute right-4 top-4 h-8 w-8 rounded-full flex items-center justify-center text-white bg-linear-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700"
      >
        <X className="h-4 w-4" />
        <span className="sr-only">Close dialog</span>
      </DialogPrimitive.Close>

    </DialogPrimitive.Content>

  </MealPlanDialogPortal>

))

MealPlanDialogContent.displayName = "MealPlanDialogContent"

export function MealPlanDialogHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {

  return (
    <div
      className={cn(
        "flex flex-col space-y-2 text-center sm:text-left",
        className
      )}
      {...props}
    />
  )

}

export function MealPlanDialogFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {

  return (
    <div
      className={cn(
        "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
        className
      )}
      {...props}
    />
  )

}

export const MealPlanDialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(( { className, ...props }, ref ) => (

  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "text-lg font-semibold",
      className
    )}
    {...props}
  />

))

MealPlanDialogTitle.displayName = "MealPlanDialogTitle"

export const MealPlanDialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(( { className, ...props }, ref ) => (

  <DialogPrimitive.Description
    ref={ref}
    className={cn(
      "text-sm text-gray-400",
      className
    )}
    {...props}
  />

))

MealPlanDialogDescription.displayName = "MealPlanDialogDescription"