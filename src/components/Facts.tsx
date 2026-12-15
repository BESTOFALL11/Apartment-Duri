import React from 'react';
import { BedDouble, SquareParking, Users, Waves } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';

const FACTS = [
  { key: 'beach', icon: Waves },
  { key: 'guests', icon: Users },
  { key: 'bedroom', icon: BedDouble },
  { key: 'parking', icon: SquareParking },
] as const;

const Facts: React.FC = () => {
  const { t } = useI18n();

  return (
    <section aria-label={t.facts.label} className="border-b border-sand-line bg-white">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-3 px-4 py-2 sm:gap-x-6 sm:px-6 md:grid-cols-4 md:gap-x-0 md:py-0 lg:px-8">
        {FACTS.map(({ key, icon: Icon }) => (
          <li
            key={key}
            className="flex items-center gap-2.5 py-3.5 sm:gap-3.5 sm:py-5 md:justify-center md:border-l md:border-sand-line md:px-4 md:py-6 md:first:border-l-0"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-aegean-mist text-aegean sm:h-10 sm:w-10">
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="min-w-0 hyphens-auto wrap-anywhere">
              <span className="block text-[0.92rem] font-bold leading-tight text-ink sm:text-base">
                {t.facts[key].value}
              </span>
              <span className="block text-[0.8rem] leading-snug text-muted sm:text-sm">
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
