import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-[13px] font-medium tracking-[0.02em] transform-gpu transition-[transform,colors,opacity,box-shadow] duration-150 ease-out active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vintage-burgundy/60 disabled:pointer-events-none disabled:opacity-45 cursor-pointer select-none",
  {
    variants: {
      variant: {
        default:
          "bg-vintage-burgundy text-[#F7F1E6] border border-transparent hover:bg-burgundy-deep hover:shadow-xs",
        olive:
          "bg-muted-olive text-[#FAF7F0] border border-transparent hover:bg-espresso hover:text-[#F7F1E6] hover:shadow-xs",
        secondary:
          "bg-ivory text-foreground border border-faded-tan hover:bg-antique-cream hover:border-muted-brown/50",
        outline:
          "border border-faded-tan bg-transparent text-foreground hover:bg-antique-cream/80 hover:border-muted-brown/50",
        ghost:
          "text-muted hover:text-foreground hover:bg-antique-cream/70",
        destructive:
          "bg-danger text-[#F7F1E6] border border-transparent hover:opacity-90",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 px-3 text-xs",
        lg: "h-10 px-6 text-[13px] font-medium",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
