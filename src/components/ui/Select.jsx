import React, { useState, createContext, useContext } from "react";

const SelectContext = createContext();

export function Select({ children, value, onValueChange }) {
  const [open, setOpen] = useState(false);
  return (
    <SelectContext.Provider value={{ value, onValueChange, open, setOpen }}>
      <div className="relative inline-block w-full">{children}</div>
    </SelectContext.Provider>
  );
}

export function SelectTrigger({ children, className = "" }) {
  const { open, setOpen } = useContext(SelectContext);
  return (
    <div
      onClick={() => setOpen(!open)}
      className={`flex items-center justify-between w-full px-3 py-2 border rounded-xl bg-white cursor-pointer hover:bg-gray-50 ${className}`}
    >
      {children}
      <span className="ml-2">{open ? "▲" : "▼"}</span>
    </div>
  );
}

export function SelectValue({ placeholder }) {
  const { value } = useContext(SelectContext);
  return (
    <span className="text-gray-700">
      {value ? value : <span className="text-gray-400">{placeholder}</span>}
    </span>
  );
}

export function SelectContent({ children, className = "" }) {
  const { open } = useContext(SelectContext);
  if (!open) return null; // hide if not open
  return (
    <div
      className={`absolute z-10 mt-1 w-full bg-white border rounded-xl shadow-lg ${className}`}
    >
      {children}
    </div>
  );
}

export function SelectItem({ children, value }) {
  const { onValueChange, setOpen } = useContext(SelectContext);
  return (
    <div
      onClick={() => {
        onValueChange(value);
        setOpen(false); // close menu after selection
      }}
      className="px-3 py-2 cursor-pointer hover:bg-blue-50 rounded-lg"
    >
      {children}
    </div>
  );
}
