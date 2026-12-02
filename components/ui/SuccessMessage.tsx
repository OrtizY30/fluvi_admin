import React from "react";

export default function SuccessMessage({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="my-4 rounded-md bg-success-soft px-4 py-3 text-center text-sm font-semibold text-success">
      {children}
    </p>
  );
}
