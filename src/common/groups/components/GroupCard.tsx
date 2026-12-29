import { createElement } from 'react';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import {
  ArrowRight,
  Baby,
  BookOpen,
  Camera,
  DoorOpen,
  Flower2,
  HandHeart,
  HeartHandshake,
  Music,
  Shield,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Entry } from '../../content/schema';
import { getGroupAccess } from '../../content/groupAccess';

const iconRules: [RegExp, LucideIcon][] = [
  [/child|kid|teen|generation|sunday school/i, Baby],
  [/youth|young|student/i, Sparkles],
  [/\bmen\b|brother|valou?r/i, Shield],
  [/women|sister|virtue|ladies/i, Flower2],
  [/couple|marri|family|families/i, HeartHandshake],
  [/choir|music|worship|praise/i, Music],
  [/media|sound|tech|stream|photo/i, Camera],
  [/usher|welcome|greet|hospitality/i, DoorOpen],
  [/prayer|intercess/i, HandHeart],
  [/golden|elder|senior|60/i, Sun],
  [/bible|study|teach|school/i, BookOpen],
];

const palettes = [
  ['#180d32', '#3c1076'],
  ['#2a1c6e', '#5a46b5'],
  ['#7a3d12', '#d08a2e'],
  ['#0e3a52', '#2b7fa8'],
  ['#5b1f3c', '#b5376b'],
  ['#2f4a12', '#6f9a2b'],
];

function hashOf(value: string) {
  let hash = 0;
  for (const character of value) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  return Math.abs(hash);
}

function groupIcon(group: Entry): LucideIcon {
  const text = `${group.name} ${group.audience ?? ''} ${group.tagline ?? ''}`;
  return iconRules.find(([pattern]) => pattern.test(text))?.[1] ?? Users;
}

/** A distinctive cover for groups without a photo, so the grid never repeats the same image. */
export function GroupCover({
  group,
  className = '',
  icon,
}: {
  group: Entry;
  className?: string;
  /** In place of the icon chosen from the name. */
  icon?: LucideIcon;
}) {
  if (group.image)
    return <img className={`group-cover ${className}`} src={group.image} alt="" loading="lazy" />;
  const hue = Number.parseInt(group.hue ?? '', 10);
  const [from, to] = Number.isFinite(hue)
    ? [`hsl(${hue} 55% 18%)`, `hsl(${hue} 50% 38%)`]
    : palettes[hashOf(group.name ?? '') % palettes.length];
  return (
    <div
      className={`group-cover group-cover-generated ${className}`}
      style={{ '--cover-from': from, '--cover-to': to } as React.CSSProperties}
      aria-hidden="true"
    >
      <span className="group-cover-pattern" />
      <span className="group-cover-icon">
        {createElement(icon ?? groupIcon(group), { size: 24 })}
      </span>
    </div>
  );
}

export function GroupCard({
  group,
  className = '',
  to = `/groups/${group.id}`,
  label = 'View group',
}: {
  group: Entry;
  className?: string;
  to?: string;
  label?: ReactNode;
}) {
  const access = getGroupAccess(group.access);
  return (
    <Link to={to} className={`group-card ${className}`}>
      <GroupCover group={group} className="group-card-image" />
      <div className="group-card-body">
        {(group.audience || access) && (
          <div className="group-card-tags">
            {group.audience && <span className="group-tag">{group.audience}</span>}
            {access && (
              <span className={`group-tag group-tag-${group.access}`}>{access.label}</span>
            )}
          </div>
        )}
        <h3>{group.name}</h3>
        <p>{group.tagline || group.description}</p>
        <span className="group-card-view">
          {label}
          <ArrowRight size={16} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
