// src/components/ui/tabs.jsx
import React, { createContext, useContext } from "react";

const TabsContext = createContext();

export function Tabs({ value, onValueChange, children }) {
  return (
    <TabsContext.Provider value={{ value, onValueChange }}>
      <div>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ children, className }) {
  return <div className={className}>{children}</div>;
}

export function TabsTrigger({ value, children }) {
  const { value: activeValue, onValueChange } = useContext(TabsContext);
  return (
    <button
      onClick={() => onValueChange(value)}
      style={{
        marginRight: "10px",
        fontWeight: activeValue === value ? "bold" : "normal",
      }}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, children }) {
  const { value: activeValue } = useContext(TabsContext);
  return activeValue === value ? <div>{children}</div> : null;
}
