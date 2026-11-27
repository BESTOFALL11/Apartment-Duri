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

/** A small hand-drawn wave, used before section labels. */
export const Wave: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 28 10" width="28" height="10" fill="none" aria-hidden="true" className={className}>
    <path
      d="M1 6.5c3-4 6-4 9 0s6 4 9 0 5.5-4 8 0"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </svg>
);

interface SectionHeadingProps {
  id?: string;
  eyebrow: string;
  title: string;
  lead?: string;
  tone?: 'light' | 'dark';
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  id,
  eyebrow,
  title,
  lead,
  tone = 'light',
  className = '',
}) => (
  <Reveal className={className}>
    <p
      className={`flex items-center gap-2.5 text-sm font-bold ${
        tone === 'dark' ? 'text-sun' : 'text-terracotta'
      }`}
    >
      <Wave />
      {eyebrow}
    </p>
    <h2
      id={id}
      className={`mt-3 max-w-3xl font-serif text-[2.15rem] font-medium leading-[1.08] tracking-[-0.015em] sm:text-5xl ${
        tone === 'dark' ? 'text-white' : 'text-ink'
      }`}
    >
      {title}
    </h2>
    {lead && (
      <p
        className={`mt-5 max-w-2xl text-lg leading-relaxed ${
          tone === 'dark' ? 'text-white/80' : 'text-muted'
        }`}
      >
        {lead}
      </p>
    )}
  </Reveal>
);
