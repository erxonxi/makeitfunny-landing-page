/** Last pointer position, shared by the hero shader and the cursor. */
export const pointer = {
  /** 0..1 from the left edge */
  x: 0.5,
  /** 0..1 from the bottom edge (WebGL convention) */
  y: 0.5,
  clientX: 0,
  clientY: 0,
  seen: false,
};

let tracking = false;

export function trackPointer(): void {
  if (tracking || typeof window === "undefined") return;
  tracking = true;
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = e.clientX / window.innerWidth;
      pointer.y = 1 - e.clientY / window.innerHeight;
      pointer.clientX = e.clientX;
      pointer.clientY = e.clientY;
      pointer.seen = true;
    },
    { passive: true },
  );
}
