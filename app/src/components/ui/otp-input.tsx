import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
  error?: string;
  disabled?: boolean;
}

/**
 * Segmented code input (login OTP, and any future redemption-code entry).
 * Implemented as one real input (correct mobile numeric keyboard, native
 * SMS autofill support) overlaid on visually segmented boxes — the
 * standard accessible pattern for this UI, rather than N separate inputs
 * fighting over focus/paste behavior.
 */
export const OtpInput = React.forwardRef<HTMLInputElement, OtpInputProps>(
  ({ length = 4, value, onChange, autoFocus, error, disabled }, ref) => {
    const [isFocused, setIsFocused] = React.useState(false);
    const boxes = Array.from({ length });

    return (
      <div className="w-full">
        <div className="relative">
          <input
            ref={ref}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={length}
            value={value}
            disabled={disabled}
            autoFocus={autoFocus}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, length))}
            className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
            aria-label="Code de vérification"
          />
          <div className="flex justify-center gap-3">
            {boxes.map((_, i) => {
              const digit = value[i];
              const isActive = isFocused && i === value.length;
              return (
                <div
                  key={i}
                  className={cn(
                    "flex h-14 w-12 items-center justify-center rounded-xl border-2 font-display text-2xl font-semibold transition-colors",
                    digit ? "border-kyufi-pine bg-kyufi-pine/5" : "border-border bg-background",
                    isActive && "border-kyufi-pine",
                    error && "border-kyufi-red"
                  )}
                >
                  {digit ?? (
                    isActive && (
                      <motion.span
                        className="h-6 w-0.5 bg-kyufi-pine"
                        animate={{ opacity: [1, 0] }}
                        transition={{ duration: 0.8, repeat: Infinity }}
                      />
                    )
                  )}
                </div>
              );
            })}
          </div>
        </div>
        {error && <p className="mt-2 text-center text-xs text-kyufi-red">{error}</p>}
      </div>
    );
  }
);
OtpInput.displayName = "OtpInput";
