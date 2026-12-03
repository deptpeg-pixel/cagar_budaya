"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  ariaLabel?: string;
  icon?: React.ReactNode;
  className?: string;
  buttonClassName?: string;
  menuAlign?: "left" | "right";
}

/**
 * Theme-aware custom dropdown replacing native HTML <select> so mobile
 * browsers (Android/iOS) render matching surface/accent styling instead of
 * jarring white OS radio dialogs.
 */
export default function CustomSelect({
  value,
  onChange,
  options,
  ariaLabel,
  icon,
  className = "",
  buttonClassName = "",
  menuAlign = "left",
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value) || options[0];

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`w-full min-h-11 bg-surface border rounded-xl px-3 py-2 text-xs text-ink flex items-center justify-between gap-2 transition-colors cursor-pointer ${
          open
            ? "border-accent ring-1 ring-accent/30"
            : "border-outline hover:border-accent/60"
        } ${buttonClassName}`}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          {icon}
          <span className="truncate text-left">{selected?.label || ""}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-ink-muted shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-accent" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute z-[80] mt-1.5 min-w-full w-max max-w-[min(90vw,20rem)] max-h-60 overflow-y-auto rounded-xl border border-outline bg-surface p-1 shadow-2xl ${
            menuAlign === "right" ? "right-0" : "left-0"
          }`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-lg text-left text-xs flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-accent/15 text-accent-strong font-semibold"
                      : "text-ink-secondary hover:bg-surface-raised hover:text-ink"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check
                      className="w-3.5 h-3.5 text-accent shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
