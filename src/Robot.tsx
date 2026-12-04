import type { Role } from "./engine/game";
export function Robot({ role }: { role?: Role }) {
  return (
    <svg viewBox="0 0 80 64" className="robot" aria-hidden="true">
      <path d="M40 3v9M35 3h10M10 28H5v18h5m60-18h5v18h-5" />
      <rect x="11" y="13" width="58" height="44" rx="13" />
      <path d="M25 45h30" />
      {role === "ROGUE" ? (
        <path d="m23 24 11 11m0-11L23 35m23-11 11 11m0-11L46 35" />
      ) : (
        <>
          <circle
            cx={role === "LEFTY" ? 25 : role === "RIGHTY" ? 31 : 28}
            cy="30"
            r="4"
          />
          <circle
            cx={role === "LEFTY" ? 47 : role === "RIGHTY" ? 53 : 50}
            cy="30"
            r="4"
          />
        </>
      )}
    </svg>
  );
}
