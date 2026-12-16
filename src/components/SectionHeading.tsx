interface Props {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "start";
  id?: string;
}

/**
 * The single heading style used by EVERY section on the site – same font,
 * size, colour and rhythm, as required by the design guidelines.
 */
export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  id,
}: Props) {
  const alignment = align === "center" ? "items-center text-center" : "items-start text-left";

  return (
    <div id={id} className={`flex flex-col gap-3 ${alignment}`}>
      {eyebrow && (
        <span className="badge badge-outline badge-primary badge-sm gap-1.5 px-3 py-3 font-medium">
          {eyebrow}
        </span>
      )}
      <h2 className="max-w-3xl text-balance text-3xl font-extrabold leading-[1.15] tracking-tight sm:text-4xl">
        {title}
      </h2>
      {description && (
        <p className="max-w-2xl text-balance text-sm leading-relaxed text-base-content/65 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
