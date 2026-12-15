import React from 'react';
import { BedDouble, CarFront, UsersRound, Waves } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';

const FACTS = [
  { key: 'beach', icon: Waves },
  { key: 'guests', icon: UsersRound },
  { key: 'bedroom', icon: BedDouble },
  { key: 'parking', icon: CarFront },
] as const;

const Facts: React.FC = () => {
  const { t } = useI18n();

  return (
    <section aria-label={t.facts.label} className="bg-lagoon text-sand">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-y-7 px-1 pt-5 pb-8 min-[360px]:px-3 md:grid-cols-4 md:px-6 md:pt-7 md:pb-10">
        {FACTS.map(({ key, icon: Icon }) => (
          <li
            key={key}
            className="flex flex-col items-center gap-2.5 border-white/15 px-1.5 text-center even:border-l md:not-first:border-l lg:flex-row lg:justify-center lg:gap-4 lg:text-left"
          >
            <Icon size={28} strokeWidth={1.4} className="shrink-0 text-sun" aria-hidden="true" />
            <span className="min-w-0 text-balance">
              <span className="block font-serif text-[0.9375rem] font-medium leading-tight min-[360px]:text-base sm:text-lg xl:text-xl">
                {t.facts[key].value}
              </span>
              <span className="mt-1 block text-[0.8rem] leading-snug text-white/80 sm:text-sm">
                {t.facts[key].label}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Facts;
