import type { OwnCelebration } from '../ownCelebrations';
import { Confetti } from '../../components/Confetti';
import { localDate } from '../../../common/feed/celebrations';
import { Cake, Heart } from 'lucide-react';

const ordinal = (n: number) => {
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${suffix}`;
};

/** A warm banner for the member on their own birthday or wedding anniversary. */
export function OwnCelebrationBanner({
  celebration,
  firstName,
}: {
  celebration: OwnCelebration;
  firstName?: string;
}) {
  const birthday = celebration.type === 'BIRTHDAY';
  return (
    <section
      className={`own-celebration ${birthday ? 'is-birthday' : 'is-wedding'}`}
      aria-label={birthday ? 'Happy birthday' : 'Happy anniversary'}
    >
      <span className="own-celebration-confetti" aria-hidden="true" />
      <Confetti onceKey={`${celebration.type}:${localDate()}`} />
      <span className="own-celebration-icon" aria-hidden="true">
        {birthday ? <Cake size={26} /> : <Heart size={26} />}
      </span>
      <div>
        <h2>
          {birthday
            ? `Happy birthday${firstName ? `, ${firstName}` : ''}! 🎉`
            : `Happy ${celebration.years ? `${ordinal(celebration.years)} ` : ''}anniversary${firstName ? `, ${firstName}` : ''}! 💍`}
        </h2>
        <p>
          {birthday
            ? 'The whole Oasis of Life family celebrates you today. May this new year be filled with God’s favour, joy and peace. “The Lord bless you and keep you.” Numbers 6:24'
            : 'We thank God for your marriage and celebrate with you today. “Therefore what God has joined together, let no one separate.” Mark 10:9'}
        </p>
      </div>
    </section>
  );
}
