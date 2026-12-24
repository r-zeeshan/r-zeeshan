/** The house with a Z for its rooms. Same drawing as public/favicon.svg. */
export default function Mark({ size = 38, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false" className={className}>
      <path d="M32 3 61 25v36H3V25z" fill="var(--cut, #dd5a40)" />
      <path d="M17 28h30v7.5L29.4 47.5H47V55H17v-7.5l17.6-12H17z" fill="#fff8ea" />
    </svg>
  );
}
