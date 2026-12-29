"use client";

import { usePathname } from "next/navigation";
import { demoStorage } from "@/lib/case";

export default function DemoNotice() {
  const pathname = usePathname();
  if (!demoStorage || !/^\/(register|login|dashboard|admin)(\/|$)/.test(pathname)) return null;
  return (
    <div className="demo-notice" role="note">
      <div className="container">
        Demo only: accounts, cases and documents entered here are temporary and will be cleared. Please
        do not upload real documents.
      </div>
    </div>
  );
}
