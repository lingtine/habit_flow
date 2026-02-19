"use client";

import { useEffect, useState } from "react";

/**
 * Returns true only after hydration is complete on the client.
 * Use this to guard rendering of date-dependent or localStorage-dependent content
 * to prevent SSR/client hydration mismatch.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
