import { z } from 'zod';
import { apiRequest } from '../auth/api/auth';
import type { Entry } from './schema';

export type DirectoryKind = 'groups' | 'departments';

const groupSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1).nullable(),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  leader: z.string(),
  activities: z.string(),
  image: z.string().nullable(),
  audience: z.string().nullable(),
  hue: z.string().nullable(),
  access: z.string(),
  allowRota: z.boolean().optional(),
  gender: z.enum(['MALE', 'FEMALE']).nullable().optional(),
});

const departmentSchema = z.object({
  id: z.string().min(1).optional(),
  slug: z.string().min(1),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  leaderName: z.string(),
  activities: z.array(z.string()),
  image: z.string().nullable(),
  hue: z.string().nullable(),
});

export async function fetchDirectory(kind: DirectoryKind, signal: AbortSignal): Promise<Entry[]> {
  const result = await apiRequest<unknown>(kind === 'groups' ? 'groups' : 'departments/public', {
    signal,
  });
  if (kind === 'groups') {
    return z
      .array(groupSchema)
      .parse(result)
      .map((group) => ({
        id: group.slug ?? group.id,
        backendId: group.id,
        name: group.name,
        tagline: group.tagline,
        description: group.description,
        leader: group.leader,
        activities: group.activities,
        image: group.image ?? '',
        audience: group.audience ?? '',
        hue: group.hue ?? '',
        access: group.access,
        allowRota: group.allowRota ? 'true' : '',
        gender: group.gender ?? '',
      }));
  }
  return z
    .array(departmentSchema)
    .parse(result)
    .map((department) => ({
      id: department.slug,
      // Needed to ask to join from the portal.
      ...(department.id ? { backendId: department.id } : {}),
      name: department.name,
      tagline: department.tagline,
      description: department.description,
      leader: department.leaderName,
      activities: department.activities.join('\n'),
      image: department.image ?? '',
      hue: department.hue ?? '',
    }));
}
