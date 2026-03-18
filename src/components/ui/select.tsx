"use client"

import * as React from "react"
import * as SelectPrimitive from "@radix-ui/react-select"
import { Check, ChevronDown, ChevronUp } from "lucide-react"
import { cn } from "@/lib/utils"

const Select = SelectPrimitive.Root
const SelectGroup = SelectPrimitive.Group
const SelectValue = SelectPrimitive.Value

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(( { className, children, ...props }, ref ) => (

  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(
      "flex h-10 w-full items-center justify-between rounded-md border",
      "border-gray-600 bg-gray-700 text-white",
      "px-3 py-2 text-sm",
      "focus:outline-none focus:ring-2 focus:ring-blue-500",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  >

    {children}

    <SelectPrimitive.Icon asChild>
      <ChevronDown className="h-4 w-4 opacity-70" />
    </SelectPrimitive.Icon>

  </SelectPrimitive.Trigger>

))

SelectTrigger.displayName = "SelectTrigger"

const SelectScrollUpButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(( { className, ...props }, ref ) => (

  <SelectPrimitive.ScrollUpButton
    ref={ref}
    className={cn(
      "flex items-center justify-center py-1",
      className
    )}
    {...props}
  >

    <ChevronUp className="h-4 w-4" />

  </SelectPrimitive.ScrollUpButton>

))

SelectScrollUpButton.displayName = "SelectScrollUpButton"

const SelectScrollDownButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(( { className, ...props }, ref ) => (

  <SelectPrimitive.ScrollDownButton
    ref={ref}
    className={cn(
      "flex items-center justify-center py-1",
      className
    )}
    {...props}
  >

    <ChevronDown className="h-4 w-4" />

  </SelectPrimitive.ScrollDownButton>

))

SelectScrollDownButton.displayName = "SelectScrollDownButton"

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(( { className, children, ...props }, ref ) => (

  <SelectPrimitive.Portal>

    <SelectPrimitive.Content
      ref={ref}
      className={cn(
        "relative z-50 min-w-32 rounded-md",
        "bg-gray-800 border border-gray-700 text-white",
        "shadow-md",
        className
      )}
      {...props}
    >

      <SelectScrollUpButton />

      <SelectPrimitive.Viewport className="p-1">
        {children}
      </SelectPrimitive.Viewport>

      <SelectScrollDownButton />

    </SelectPrimitive.Content>

  </SelectPrimitive.Portal>

))

SelectContent.displayName = "SelectContent"

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(( { className, children, ...props }, ref ) => (

  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex items-center rounded-sm py-2 pl-8 pr-2",
      "text-sm cursor-pointer",
      "focus:bg-blue-600 focus:text-white",
      "data-disabled:pointer-events-none data-disabled:opacity-50",
      className
    )}
    {...props}
  >

    <span className="absolute left-2 flex items-center justify-center">

      <SelectPrimitive.ItemIndicator>
        <Check className="h-4 w-4" />
      </SelectPrimitive.ItemIndicator>

    </span>

    <SelectPrimitive.ItemText>
      {children}
    </SelectPrimitive.ItemText>

  </SelectPrimitive.Item>

))

SelectItem.displayName = "SelectItem"

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(( { className, ...props }, ref ) => (

  <SelectPrimitive.Separator
    ref={ref}
    className={cn("my-1 h-px bg-gray-600", className)}
    {...props}
  />

))

SelectSeparator.displayName = "SelectSeparator"

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
}