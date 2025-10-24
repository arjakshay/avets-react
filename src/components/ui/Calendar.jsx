import * as React from "react";
import { DayPicker } from "react-day-picker";
import 'react-day-picker/dist/style.css';
import { cn } from "@/lib/utils";

export function Calendar({ className, selected, onSelect, mode = "single", ...props }) {
  return (
    <div className={cn("p-3", className)}>
      <DayPicker
        mode={mode}          // "single" or "range"
        selected={selected}  // Date or { from, to } for range
        onSelect={onSelect}  // callback when date/range changes
        {...props}
      />
    </div>
  );
}
