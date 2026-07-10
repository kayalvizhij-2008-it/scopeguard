"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, id, className, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-brand-text dark:text-[#e7ece9]">
            {label}
          </label>
        )}
        <input id={id} ref={ref} className={cn("input-base", className)} {...props} />
        {hint && <p className="mt-1 text-xs text-brand-muted">{hint}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, hint, id, className, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-brand-text dark:text-[#e7ece9]">
            {label}
          </label>
        )}
        <textarea id={id} ref={ref} className={cn("input-base min-h-[120px] resize-y", className)} {...props} />
        {hint && <p className="mt-1 text-xs text-brand-muted">{hint}</p>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";
