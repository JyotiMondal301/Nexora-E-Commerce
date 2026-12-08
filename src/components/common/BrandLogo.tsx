export function BrandLogo({
  tone = 'dark',
  compact = false,
}: {
  tone?: 'dark' | 'light';
  compact?: boolean;
}) {
  const ink = tone === 'light' ? '#F8F7F4' : '#20211F';
  const accent = '#315C46';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={compact ? 22 : 26}
        height={compact ? 22 : 26}
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="1.5"
          y="1.5"
          width="25"
          height="25"
          rx="3"
          stroke={ink}
          strokeWidth="1.6"
        />
        <path
          d="M8.5 20V8L19.5 20V8"
          stroke={ink}
          strokeWidth="1.8"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <rect x="19.5" y="19.5" width="3" height="3" fill={accent} />
      </svg>
      <span
        className={`font-semibold tracking-[0.14em] uppercase whitespace-nowrap ${
          compact ? 'text-sm' : 'text-[15px]'
        } ${tone === 'light' ? 'text-[#F8F7F4]' : 'text-[#20211F]'}`}
      >
        Nexora
      </span>
    </span>
  );
}
