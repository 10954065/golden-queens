"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

/** Branded toast notifications (success / error / info) for forms and admin actions. */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-emerald-600" />,
        info: <InfoIcon className="size-4 text-navy-600" />,
        warning: <TriangleAlertIcon className="size-4 text-gold-600" />,
        error: <OctagonXIcon className="size-4 text-crimson-500" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--color-navy-950)",
          "--normal-text": "var(--color-ivory-50)",
          "--normal-border": "rgb(255 255 255 / 0.1)",
          "--border-radius": "4px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "font-sans shadow-cinematic",
          title: "font-display font-semibold",
          description: "text-navy-200!",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
