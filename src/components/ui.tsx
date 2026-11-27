import React from 'react';
import { useInView } from '../utils';

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Delay in milliseconds, for gentle staggering. */
  delay?: number;
}

/** Fades content up the first time it scrolls into view. */
export const Reveal: React.FC<RevealProps> = ({ delay = 0, className = '', style, children, ...rest }) => {
  const [ref, shown] = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`reveal ${shown ? 'is-shown' : ''} ${className}`}
      style={delay ? { ...style, transitionDelay: `${delay}ms` } : style}
      {...rest}
    >
      {children}
    </div>
  );
};

interface SectionHeadingProps {
  id?: string;
  chapter?: string;
  eyebrow: string;
  title: string;
  lead?: string;
  tone?: 'light' | 'dark';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  id,
  chapter,
  eyebrow,
  title,
  lead,
  tone = 'light',
  className = '',
}) => (
  <Reveal className={className}>
    <div className="flex items-center gap-3">
      {chapter && (
        <span
          aria-hidden="true"
          className={`font-serif text-lg sm:text-xl font-normal tracking-tight tabular-nums ${
            tone === 'dark' ? 'text-sun/85' : 'text-aegean/55'
          }`}
        >
          {chapter}
        </span>
      )}
      <span
        aria-hidden="true"
        className={`h-px w-8 ${tone === 'dark' ? 'bg-sun/55' : 'bg-aegean/35'}`}
      />
      <p
        className={`text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] ${
          tone === 'dark' ? 'text-sun' : 'text-aegean'
        }`}
      >
        {eyebrow}
      </p>
    </div>

    <h2
      id={id}
      className={`mt-3.5 max-w-3xl font-serif text-[2.2rem] font-medium leading-[1.06] tracking-[-0.02em] sm:text-[3.05rem] lg:text-[3.35rem] ${
        tone === 'dark' ? 'text-white' : 'text-ink'
      }`}
    >
      {title}
    </h2>

    {lead && (
      <p
        className={`mt-4 max-w-xl text-base leading-relaxed sm:text-[1.08rem] ${
          tone === 'dark' ? 'text-white/80' : 'text-muted'
        }`}
      >
        {lead}
      </p>
    )}
  </Reveal>
);
