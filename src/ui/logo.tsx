export default function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="2 2 42 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="6"
      strokeMiterlimit="20"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 34V5H12a6.5 6.5 0 0 1 0 13H5M12 18L20.5 29.5L30 2L42 36.6" />
    </svg>
  );
}
