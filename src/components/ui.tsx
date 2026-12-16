import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { useInView } from '../utils';

interface SwitchOption<T> {
  value: T;
  label: string;
  icon: LucideIcon;
}

/** A shared two-way view selector. The indicator slides independently of the labels. */
export function ViewSwitch<T extends string>({ label, options, value, onChange, compact = false }: {
  label: string;
  options: [SwitchOption<T>, SwitchOption<T>];
  value: T;
  onChange: (value: T) => void;
  compact?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className="view-switch" data-second={value === options[1].value}>
      {options.map(({ value: id, label: text, icon: Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={compact ? 'min-h-9 px-3 text-xs' : 'min-h-11 px-3 text-sm sm:px-5'}
        >
          <Icon aria-hidden="true" size={compact ? 14 : 17} className={compact ? 'hidden sm:block' : ''} />
          {text}
        </button>
      ))}
    </div>
  );
}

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
      className={`text-xs font-bold uppercase tracking-[0.16em] ${
        tone === 'dark' ? 'text-sun' : 'text-accent'
      }`}
    >
      {eyebrow}
    </p>

    <h2
      id={id}
      className={`mt-2.5 max-w-3xl font-serif text-[1.95rem] font-medium leading-[1.08] tracking-[-0.02em] sm:text-[2.75rem] lg:text-[3.15rem] ${
        tone === 'dark' ? 'text-white' : 'text-ink'
      }`}
    >
      {title}
    </h2>

    {lead && (
      <p
        className={`mt-3.5 max-w-xl text-base leading-relaxed sm:mt-4 sm:text-[1.0625rem] ${
          tone === 'dark' ? 'text-white/80' : 'text-muted'
        }`}
      >
        {lead}
      </p>
    )}
  </Reveal>
);
