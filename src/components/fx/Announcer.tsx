"use client";

import { useFx } from "./store";

/** Tells screen reader users what the sound and party buttons just did. */
export default function Announcer() {
  const message = useFx((s) => s.announcement);
  return (
    <p className="sr" aria-live="polite">
      {message}
    </p>
  );
}
