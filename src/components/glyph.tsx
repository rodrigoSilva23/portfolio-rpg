import { type SectionId } from "@/lib/routes";

/** Um azulejo por seção, montado só com quartos de círculo. */
const shapes: Record<SectionId, React.ReactNode> = {
  projects: (
    <>
      <path d="M0 0h20A20 20 0 0 1 0 20Z M40 0v20A20 20 0 0 1 20 0Z M40 40H20A20 20 0 0 1 40 20Z M0 40V20A20 20 0 0 1 20 40Z" className="fill-bg" />
      <path d="M20 11 29 20 20 29 11 20Z" className="fill-signal" />
    </>
  ),
  stack: (
    <>
      <path d="M0 0H40A40 40 0 0 1 0 40Z" className="fill-bg" />
      <path d="M0 0H28A28 28 0 0 1 0 28Z" className="fill-ink" />
      <path d="M0 0H16A16 16 0 0 1 0 16Z" className="fill-signal" />
    </>
  ),
  experience: (
    <>
      <path d="M0 20A20 20 0 0 1 20 0V20Z M20 20H40A20 20 0 0 1 20 40Z" className="fill-bg" />
      <path d="M20 0A20 20 0 0 1 40 20H20Z M0 20H20V40A20 20 0 0 1 0 20Z" className="fill-signal" />
    </>
  ),
  contact: (
    <>
      <path d="M0 0A40 40 0 0 1 40 40A40 40 0 0 1 0 0Z" className="fill-signal" />
      <path d="M40 0A40 40 0 0 1 22 17A40 40 0 0 1 40 0Z M0 40A40 40 0 0 1 18 23A40 40 0 0 1 0 40Z" className="fill-bg stroke-bg" strokeWidth="3" />
    </>
  ),
};

export function Glyph({ section, className }: { section: SectionId; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" className="fill-ink" />
      {shapes[section]}
    </svg>
  );
}
