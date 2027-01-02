'use client';
/** Light sandy backdrop with dot grid + playful confetti shapes. */
export function AmbientBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-background" />
      <div className="absolute inset-0 bg-grid opacity-60" />
      <span className="absolute right-[6%] top-[10%] text-3xl font-black text-primary/25 rotate-12">✦</span>
      <span className="absolute left-[8%] top-[18%] text-2xl font-black text-secondary/25 -rotate-12">+</span>
      <span className="absolute right-[12%] bottom-[14%] text-2xl font-black text-accent/25 rotate-45">▲</span>
      <span className="absolute left-[5%] bottom-[24%] h-5 w-5 rounded-full border-4 border-warning/40" />
    </div>
  );
}
