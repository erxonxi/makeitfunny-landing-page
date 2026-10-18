"use client";

import Image from "next/image";
import { useEffect } from "react";

/** Shown instead of a blank page if something breaks while rendering. */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="sec center not-found">
      <Image
        src="/smiley-sad.svg"
        width={180}
        height={180}
        alt="Carita triste"
        priority
      />
      <h1
        className="big"
        data-text="Ups"
        style={{ "--fill": "100%" } as React.CSSProperties}
      >
        <span>Ups</span>
      </h1>
      <p className="motto">Algo se ha roto. Esto no es divertido.</p>
      <button
        type="button"
        className="mail"
        onClick={reset}
        style={{
          fontSize: "clamp(1.5rem, 5vw, 4rem)",
          border: 0,
          padding: 0,
          cursor: "pointer",
        }}
      >
        Reintentar
      </button>
    </main>
  );
}
