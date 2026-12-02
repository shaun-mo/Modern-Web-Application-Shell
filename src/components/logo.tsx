/**
 * The placeholder product logo: a simple mark and the product name, drawn
 * in currentColor so it is dark in light mode and light in dark mode.
 * Replace it with your own (an SVG about 14px tall works best).
 */
export function Logo({ name }: { name: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <svg viewBox="0 0 16 16" aria-hidden fill="currentColor">
        <path d="M8 1.25 14.75 14.5H1.25L8 1.25Zm0 4.2L4.6 12.2h6.8L8 5.45Z" fillRule="evenodd" />
      </svg>
      <span className="text-[13px] leading-none font-semibold tracking-[-0.01em]">{name}</span>
    </span>
  )
}
