import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "404 — esto no es divertido",
  robots: { index: false },
};

export default function NotFound() {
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
        data-text="404"
        style={{ "--fill": "100%" } as React.CSSProperties}
      >
        <span>404</span>
      </h1>
      <p className="motto">Esto no es divertido.</p>
      <Link
        className="mail"
        href="/"
        style={{ fontSize: "clamp(1.5rem, 5vw, 4rem)" }}
      >
        Volver a la fiesta
      </Link>
    </main>
  );
}
