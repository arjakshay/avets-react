import React from "react";
import { cn } from "../../lib/utils";

// Table.jsx
export const Table = ({ className, ...props }) => (
  <div className="relative w-full overflow-auto">
    <table className={cn("w-full caption-bottom text-sm", className)} {...props} />
  </div>
);

// TableHeader.jsx
export const TableHeader = ({ ...props }) => <thead {...props} />;

// TableRow.jsx
export const TableRow = ({ className, ...props }) => (
  <tr className={cn("border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted", className)} {...props} />
);

// TableHead.jsx
export const TableHead = ({ className, ...props }) => (
  <th
    className={cn(
      "h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])>pr-0",
      className
    )}
    {...props}
  />
);

// TableBody.jsx
export const TableBody = ({ className, ...props }) => (
  <tbody className={cn("[&_tr:last-child]:border-0", className)} {...props} />
);

// TableCell.jsx
export const TableCell = ({ className, ...props }) => (
  <td
    className={cn("p-4 align-middle [&:has([role=checkbox])>pr-0", className)}
    {...props}
  />
);