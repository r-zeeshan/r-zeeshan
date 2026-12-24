type P = { className?: string };

const STAR = 'M7 .8l1.8 3.8 4.1.6-3 2.9.7 4.1L7 10.3l-3.6 1.9.7-4.1-3-2.9 4.1-.6z';

/** Five stars, for the Upwork line: every scored review on the profile is five stars. */
export const Stars = ({ className }: P) => (
  <svg width="84" height="14" viewBox="0 0 84 14" aria-hidden="true" className={className}>
    <g fill="currentColor">
      {[0, 17, 34, 51, 68].map((x) => (
        <path key={x} transform={`translate(${x} 0)`} d={STAR} />
      ))}
    </g>
  </svg>
);
