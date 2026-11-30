// Small stroke icons. Decorative: every one is aria-hidden; the text beside it carries the meaning.

type P = { className?: string };

export const ArrowLeft = ({ className }: P) => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={className}>
    <path d="M13 8H3M7 4L3 8l4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ArrowRight = ({ className }: P) => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={className}>
    <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ArrowDown = ({ className }: P) => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className={className}>
    <path d="M8 3v10M4 9l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const External = ({ className }: P) => (
  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" className={className}>
    <path d="M5 11l6-6M6 5h5v5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Plus = ({ className }: P) => (
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className={className}>
    <path d="M5 1v8M1 5h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const Check = ({ className }: P) => (
  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" className={className}>
    <path d="M3 8.5l3.2 3L13 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const STAR = 'M7 .8l1.8 3.8 4.1.6-3 2.9.7 4.1L7 10.3l-3.6 1.9.7-4.1-3-2.9 4.1-.6z';

/** Five stars, for the Upwork line: every scored review on the profile is five stars. */
export const Stars = ({ className }: P) => (
  <svg width="72" height="12" viewBox="0 0 84 14" aria-hidden="true" className={className}>
    <g fill="currentColor">
      {[0, 17, 34, 51, 68].map((x) => (
        <path key={x} transform={`translate(${x} 0)`} d={STAR} />
      ))}
    </g>
  </svg>
);

export const QuoteMark = ({ className }: P) => (
  <svg width="36" height="28" viewBox="0 0 44 34" aria-hidden="true" className={className}>
    <path
      d="M0 34V20C0 8 7 1.5 18 0l1.5 5C13 7 10 11 10 16h8v18H0zm24 0V20C24 8 31 1.5 42 0l1.5 5C37 7 34 11 34 16h8v18H24z"
      fill="currentColor"
    />
  </svg>
);
