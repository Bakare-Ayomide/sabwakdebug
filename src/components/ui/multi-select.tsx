"use client";

import * as React from "react";
import { X, Check, ChevronsUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Option {
  label: string;
  value: string;
}

interface MultiSelectProps {
  options: Option[];
  selected: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
}

export function MultiSelect({
  options,
  selected,
  onChange,
  placeholder = "Select items...",
}: MultiSelectProps) {
  const [open, setOpen] = React.useState(false);

  const toggleOption = (value: string) => {
    const newSelected = selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value];
    onChange(newSelected);
  };

  const selectedLabels = options
    .filter((opt) => selected.includes(opt.value))
    .map((opt) => opt.label);

  return (
    <div className="relative w-full font-sans">
      <div
        className={cn(
          "min-h-11 w-full rounded-xl border bg-card p-1 shadow-sm focus-within:ring-2 focus-within:ring-primary/20 flex flex-wrap gap-1 items-center px-3 cursor-pointer",
          open && "border-primary/50"
        )}
        onClick={() => setOpen(!open)}
      >
        {selected.length === 0 && (
          <span className="text-muted-foreground text-sm">{placeholder}</span>
        )}
        {selectedLabels.map((label, i) => (
          <Badge
            key={i}
            variant="secondary"
            className="rounded-lg h-7 px-2 text-[10px] font-bold uppercase flex items-center gap-1 group"
          >
            {label}
            <X
              className="h-3 w-3 cursor-pointer hover:text-destructive transition-colors"
                onClick={(e) => {
                    e.stopPropagation();
                    toggleOption(options.find(o => o.label === label)?.value || "");
                }}
            />
          </Badge>
        ))}
        <div className="ml-auto">
            <ChevronsUpDown className="h-4 w-4 opacity-50" />
        </div>
      </div>

      {open && (
        <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <div className="absolute top-12 left-0 w-full bg-card border rounded-2xl shadow-2xl z-20 max-h-[300px] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
            <div className="p-2 space-y-1">
                {options.map((opt) => (
                <div
                    key={opt.value}
                    className={cn(
                    "flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer text-sm transition-all hover:bg-primary/5",
                    selected.includes(opt.value) && "bg-primary/10 text-primary font-bold"
                    )}
                    onClick={() => toggleOption(opt.value)}
                >
                    {opt.label}
                    {selected.includes(opt.value) && <Check className="h-4 w-4" />}
                </div>
                ))}
            </div>
            </div>
        </>
      )}
    </div>
  );
}
