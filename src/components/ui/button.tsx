import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

/**
 * Golden Queens button system.
 * Squared, confident shapes with Sora type. Large sizes switch to the uppercase
 * "matchday" treatment used for primary calls to action.
 */
const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden",
    "rounded-[3px] border border-transparent font-display font-semibold whitespace-nowrap select-none",
    "transition-[background-color,color,border-color,box-shadow,transform] duration-300 ease-out-expo",
    "outline-none focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50",
    "aria-invalid:border-destructive",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/88",
        gold: "bg-gold-400 text-navy-950 shadow-[0_10px_30px_-12px_rgb(251_197_22/0.55)] hover:bg-gold-300",
        crimson: "bg-crimson-500 text-white hover:bg-crimson-400",
        navy: "bg-navy-900 text-ivory-50 hover:bg-navy-800",
        outline:
          "border-border bg-transparent text-foreground hover:border-foreground/40 hover:bg-foreground/5 aria-expanded:bg-foreground/5",
        "outline-light":
          "border-white/35 bg-white/[0.03] text-ivory-50 backdrop-blur-sm hover:border-white/70 hover:bg-white/10",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "text-foreground hover:bg-foreground/6 aria-expanded:bg-foreground/6",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/18 focus-visible:ring-destructive/30",
        link: "h-auto! border-0 px-0! text-foreground underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 text-sm",
        xs: "h-7 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1.5 px-3 text-[0.8rem] [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 px-6 text-[0.8rem] tracking-[0.14em] uppercase",
        xl: "h-14 px-8 text-[0.82rem] tracking-[0.16em] uppercase",
        icon: "size-10",
        "icon-xs": "size-7 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }

function Button({ className, variant = "default", size = "default", asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants, type ButtonProps }
