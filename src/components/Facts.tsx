import React from 'react';
import { BedDouble, CarFront, House, UsersRound } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';

const FACTS = [
  { key: 'area', icon: House },
  { key: 'guests', icon: UsersRound },
  { key: 'bedroom', icon: BedDouble },
  { key: 'parking', icon: CarFront },
] as const;

const Facts: React.FC = () => {
  const { t } = useI18n();

  return (
    <div className="hero-facts">
      <ul aria-label={t.facts.label} className="grid grid-cols-2 text-left">
        {FACTS.map(({ key, icon: Icon }) => (
          <li
            key={key}
            className="flex items-center"
          >
            <Icon size={24} strokeWidth={1.55} className="shrink-0 text-sun" aria-hidden="true" />
            <span className="min-w-0 text-balance">
              <span className="block font-serif font-medium leading-tight">
                {t.facts[key].value}
              </span>
              <span className="mt-0.5 block text-[0.8em] leading-snug text-white/80">
                {t.facts[key].label}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Facts;
