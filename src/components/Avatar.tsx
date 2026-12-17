import Image from "next/image";
import { initials } from "@/lib/format";

interface Props {
  src?: string;
  name: string;
  /** Diameter in pixels. */
  size?: number;
  className?: string;
}

/**
 * Avatar that copes with every source we store:
 *  - `https://` (ImageBB) → optimised through next/image
 *  - `data:` (generated fallback avatar) → plain <img>, which next/image rejects
 *  - empty → initials monogram
 */
export default function Avatar({ src, name, size = 48, className = "" }: Props) {
  const radius = "rounded-full";
  const sizing = { width: size, height: size };

  if (src?.startsWith("data:")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- data: URIs cannot be optimised
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className={`object-cover ${radius} ${className}`}
        style={sizing}
      />
    );
  }

  if (src) {
    return (
      <span
        className={`relative inline-block overflow-hidden bg-base-200 ${radius} ${className}`}
        style={sizing}
      >
        <Image src={src} alt={name} fill sizes={`${size}px`} className="object-cover" />
      </span>
    );
  }

  return (
    <span
      className={`grid place-items-center bg-primary/10 font-bold text-primary ${radius} ${className}`}
      style={sizing}
      aria-label={name}
    >
      <span style={{ fontSize: Math.max(11, Math.round(size * 0.36)) }}>
        {initials(name)}
      </span>
    </span>
  );
}
