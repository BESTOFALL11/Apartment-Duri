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
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 px-4 sm:px-6 md:grid-cols-4 md:gap-x-0 lg:px-8">
        {FACTS.map(({ key, icon: Icon }) => (
          <li
            key={key}
            className="flex items-center gap-3.5 py-5 sm:py-6 md:justify-center md:border-l md:border-sand-line md:px-3 md:first:border-l-0"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-aegean-mist text-aegean">
              <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-bold leading-tight text-ink">{t.facts[key].value}</span>
              <span className="block text-sm leading-snug text-muted">{t.facts[key].label}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Facts;
