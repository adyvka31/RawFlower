interface PaperPlane3DIconProps {
  className?: string;
}

export function PaperPlane3DIcon({ className = '' }: PaperPlane3DIconProps) {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient
          id="plane-top-wing"
          x1="8"
          y1="20"
          x2="42"
          y2="8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#fff9ec" />
          <stop offset="55%" stopColor="#f3dfb7" />
          <stop offset="100%" stopColor="#e7b14b" />
        </linearGradient>
        <linearGradient
          id="plane-lower-wing"
          x1="14"
          y1="28"
          x2="42"
          y2="14"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#e4c68e" />
          <stop offset="100%" stopColor="#c5872e" />
        </linearGradient>
        <linearGradient
          id="plane-crease-dark"
          x1="18"
          y1="26"
          x2="38"
          y2="12"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#7a4522" />
          <stop offset="100%" stopColor="#b97728" />
        </linearGradient>
      </defs>

      {/* Upper lit paper wing */}
      <path
        d="M5.5 22.8L42.8 7.5L21.5 28.4L5.5 22.8Z"
        fill="url(#plane-top-wing)"
      />

      {/* Inner 3D folded fuselage shadow */}
      <path
        d="M21.5 28.4L42.8 7.5L23.2 38.2L21.5 28.4Z"
        fill="url(#plane-crease-dark)"
      />

      {/* Deep underside paper keel */}
      <path
        d="M23.2 38.2L29.6 31.8L25.4 29.8L23.2 38.2Z"
        fill="#532b18"
      />

      {/* Lower right wing catching warm gold light */}
      <path
        d="M21.5 28.4L42.8 7.5L36.2 35.6L21.5 28.4Z"
        fill="url(#plane-lower-wing)"
      />

      {/* Crisp origami ridge highlight */}
      <path
        d="M21.5 28.4L42.8 7.5"
        stroke="rgba(255, 250, 238, 0.72)"
        strokeWidth="0.9"
      />
    </svg>
  );
}
