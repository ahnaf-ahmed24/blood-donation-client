"use client";

import { useId } from "react";

interface Props {
  size?: number;
  withWordmark?: boolean;
  className?: string;
}

/**
 * LifeLink mark: a blood droplet with a heartbeat trace.
 * Kept as an inline SVG so it stays crisp, themeable and dependency free.
 */
export default function Logo({ size = 34, withWordmark = true, className = "" }: Props) {
  const gradientId = useId();

  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        role="img"
        aria-label="LifeLink logo"
        className="shrink-0"
      >
        <path
          d="M24 3.5c0 0-16.5 17.8-16.5 29.2a16.5 16.5 0 1 0 33 0C40.5 21.3 24 3.5 24 3.5Z"
          fill={`url(#${gradientId})`}
        />
        <path
          d="M13.5 30.5h5.4l2.8-7.4 4.2 13.6 3.1-6.2h5.5"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <defs>
          <linearGradient
            id={gradientId}
            x1="8"
            y1="3"
            x2="41"
            y2="48"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#f87171" />
            <stop offset="1" stopColor="#dc2626" />
          </linearGradient>
        </defs>
      </svg>
      {withWordmark && (
        <span className="text-[1.35rem] font-extrabold leading-none tracking-tight">
          Life<span className="text-primary">Link</span>
        </span>
      )}
    </span>
  );
}
