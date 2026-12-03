interface PushPin3DIconProps {
  id: string;
  className?: string;
}

export function PushPin3DIcon({ id, className = '' }: PushPin3DIconProps) {
  const headId = `pin-head-${id}`;
  const bodyId = `pin-body-${id}`;
  const needleId = `pin-needle-${id}`;

  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <radialGradient
          id={headId}
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(10.5 7.5) rotate(48) scale(13)"
        >
          <stop offset="0%" stopColor="#fff3cf" />
          <stop offset="32%" stopColor="#ecc064" />
          <stop offset="76%" stopColor="#b57128" />
          <stop offset="100%" stopColor="#633317" />
        </radialGradient>
        <linearGradient
          id={bodyId}
          x1="8"
          y1="10"
          x2="21"
          y2="23"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#f4cb77" />
          <stop offset="55%" stopColor="#a86224" />
          <stop offset="100%" stopColor="#4c2514" />
        </linearGradient>
        <linearGradient
          id={needleId}
          x1="16"
          y1="20"
          x2="25"
          y2="31"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#e8e2dc" />
          <stop offset="55%" stopColor="#9c9089" />
          <stop offset="100%" stopColor="#4e4139" />
        </linearGradient>
      </defs>

      <ellipse
        cx="23.5"
        cy="30.2"
        rx="2.6"
        ry="1.15"
        fill="rgba(42, 24, 16, 0.34)"
      />

      <path
        d="M17.2 21.5L23.5 30.1L19.1 20.1L17.2 21.5Z"
        fill={`url(#${needleId})`}
      />

      <ellipse
        cx="16.4"
        cy="19"
        rx="6.8"
        ry="3.1"
        transform="rotate(-38 16.4 19)"
        fill={`url(#${bodyId})`}
      />

      <path
        d="M10.4 13.8C12 15.8 12.8 16.6 13.6 18.6L19.1 14.3C17.1 13.3 16.4 12.4 14.8 10.3L10.4 13.8Z"
        fill={`url(#${bodyId})`}
      />

      <ellipse
        cx="11.6"
        cy="10.8"
        rx="7.4"
        ry="4.8"
        transform="rotate(-38 11.6 10.8)"
        fill="#5b2d18"
      />
      <ellipse
        cx="11"
        cy="10.1"
        rx="7.2"
        ry="4.5"
        transform="rotate(-38 11 10.1)"
        fill={`url(#${headId})`}
      />

      <ellipse
        cx="9.1"
        cy="8.3"
        rx="2.9"
        ry="1.15"
        transform="rotate(-38 9.1 8.3)"
        fill="rgba(255, 255, 255, 0.65)"
      />
    </svg>
  );
}
