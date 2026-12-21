/** Line icons for the "What I bring" cards, drawn on a 24×24 grid in the current text colour. */
const ICONS: Record<string, React.ReactNode> = {
  layers: (
    <>
      <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" />
      <path d="m3 12 9 4.5 9-4.5" />
      <path d="m3 16.5 9 4.5 9-4.5" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
      <path d="M8 10.5h5M10.5 8v5" />
    </>
  ),
  devices: (
    <>
      <rect x="2.5" y="4" width="13" height="10" rx="1.5" />
      <path d="M6 18h6M9 14v4" />
      <rect x="17" y="8" width="4.5" height="12" rx="1.2" />
    </>
  ),
  motion: (
    <>
      <path d="M6 4.5 18.5 10l-5.2 1.8-2 5.2L6 4.5Z" />
      <path d="M3 13.5a9 9 0 0 0 7.5 7.5M3 18a4.5 4.5 0 0 0 3 3" />
    </>
  ),
  system: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
      <circle cx="17.25" cy="17.25" r="3.75" />
    </>
  ),
  spark: (
    <>
      <path d="M11 3.5 12.9 9l5.6 1.9-5.6 1.9L11 18.5l-1.9-5.7-5.6-1.9L9.1 9 11 3.5Z" />
      <path d="M18.5 15.5v5M16 18h5" />
    </>
  ),
};

export function ServiceIcon({ name }: { name: string }) {
  const icon = ICONS[name];
  if (!icon) return null;
  return (
    <svg className="service-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {icon}
    </svg>
  );
}
