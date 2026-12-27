interface LandingBrandMarkProps {
  size?: "sm" | "md";
  dark?: boolean;
}

export function LandingBrandMark({ size = "md", dark = false }: LandingBrandMarkProps) {
  const box = size === "sm" ? "h-7 w-7 rounded-lg" : "h-8 w-8 rounded-[9px]";
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`relative grid ${box} place-items-center bg-gradient-to-br from-[#6B62FF] to-[#4A3FE3] shadow-[0_2px_10px_rgba(91,80,246,0.32)] ring-1 ring-inset ring-white/25`}
      >
        <svg viewBox="0 0 24 24" className="h-[15px] w-[15px] text-white" fill="currentColor" aria-hidden="true">
          <path d="M6.5 4.5h6.2c3.55 0 5.95 2.08 5.95 5.25 0 3.18-2.4 5.3-5.95 5.3H9.7v4.45H6.5v-15zm3.2 2.95v4.65h2.85c1.66 0 2.73-.88 2.73-2.32 0-1.45-1.07-2.33-2.73-2.33H9.7z" />
          <circle cx="17.2" cy="17.8" r="1.9" fill="#C7D2FE" />
        </svg>
      </span>
      <span
        className={`lz-display text-[19px] font-bold tracking-[-0.03em] ${
          dark ? "text-white" : "text-[#0F111A]"
        }`}
      >
        Planz
      </span>
    </span>
  );
}
