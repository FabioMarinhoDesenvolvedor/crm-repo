import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s/g, "-");
    return (
      <div className="space-y-1.5">
        {label && <label htmlFor={inputId} className="ct-label block">{label}</label>}
        <div className="relative">
          {icon && (
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ct-text-muted">{icon}</div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "ct-input",
              icon && "pl-10",
              error && "border-ct-red focus:border-ct-red focus:ring-ct-red/20",
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-ct-red">{error}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s/g, "-");
    return (
      <div className="space-y-1.5">
        {label && <label htmlFor={inputId} className="ct-label block">{label}</label>}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            "ct-input min-h-[96px] resize-y",
            error && "border-ct-red",
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-ct-red">{error}</p>}
      </div>
    );
  }
);
TextArea.displayName = "TextArea";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, options, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s/g, "-");
    return (
      <div className="space-y-1.5">
        {label && <label htmlFor={inputId} className="ct-label block">{label}</label>}
        <select
          ref={ref}
          id={inputId}
          className={cn("ct-input bg-ct-elevated appearance-none cursor-pointer", error && "border-ct-red", className)}
          {...props}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} className="bg-ct-surface">
              {o.label}
            </option>
          ))}
        </select>
        {error && <p className="text-xs text-ct-red">{error}</p>}
      </div>
    );
  }
);
Select.displayName = "Select";
