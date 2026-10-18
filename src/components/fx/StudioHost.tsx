"use client";

import {
  Component,
  lazy,
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useState,
} from "react";
import { announce, openStudio, togglePlay } from "./actions";
import { useFx } from "./store";
import { hydrateStudio, studioStore, useStudio } from "./studio/store";

const loadStudio = () => import("./studio/Studio");

/** Starts downloading the studio before the click, e.g. on hover. */
export function preloadStudio(): void {
  // A failed download shows up (and is handled) when the studio opens.
  loadStudio().catch(() => {});
}

/**
 * If the studio's code can't be downloaded (bad connection, or a new deploy
 * removed the old files) the rest of the page must keep working.
 */
class StudioBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("[studio]", error);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Mounts the studio the first time it opens (its code is a separate chunk),
 * opens it straight away for #acid= share links, and shows a mini player
 * while the loop keeps playing with the studio closed.
 */
export default function StudioHost() {
  const open = useStudio((s) => s.open);
  const bpm = useStudio((s) => s.pattern.bpm);
  const playing = useFx((s) => s.playing);
  const [mounted, setMounted] = useState(false);
  // React remembers a failed lazy(): a new one tries the download again.
  const [Studio, setStudio] = useState(() => lazy(loadStudio));
  if (open && !mounted) setMounted(true);

  const onError = useCallback(() => {
    setStudio(() => lazy(loadStudio));
    setMounted(false);
    // The loop still starts, so the mini player can open it again later.
    studioStore.set({ open: false });
    announce(
      "No se ha podido abrir la 303. Prueba otra vez o recarga la página.",
    );
  }, []);

  useEffect(() => {
    // The last loop from this browser, or the one in a share link.
    if (hydrateStudio()) studioStore.set({ open: true });
  }, []);

  return (
    <>
      {mounted && (
        <StudioBoundary onError={onError}>
          <Suspense fallback={null}>
            <Studio />
          </Suspense>
        </StudioBoundary>
      )}
      {playing && !open && (
        <div className="mini" role="group" aria-label="Acid sonando">
          <button type="button" className="mini-open" onClick={openStudio}>
            <span className="dot" aria-hidden="true" />
            Acid · {bpm} BPM
            <span className="sr">: abrir la 303 y la 909</span>
          </button>
          <button
            type="button"
            className="mini-stop"
            aria-label="Parar el acid"
            onClick={togglePlay}
          >
            <span aria-hidden="true">■</span>
          </button>
        </div>
      )}
    </>
  );
}
