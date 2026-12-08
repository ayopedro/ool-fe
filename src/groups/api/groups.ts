import { z } from 'zod';
import { PAGE_SIZE } from '../../components/pageSize';
import { authenticatedRequest } from '../../auth/session';

const groupValuesSchema = z.object({
  name: z.string().trim().max(200),
  tagline: z.string().trim().max(500),
  description: z.string().trim().max(10000),
  leader: z.string().trim().max(200),
  activities: z.string().trim().max(10000),
  image: z
    .string()
    .trim()
    .max(2048)
    .refine((value) => {
      if (!value) return true;
      try {
        return ['http:', 'https:'].includes(new URL(value).protocol);
      } catch {
        return false;
      }
    }, 'Enter a link beginning with http:// or https://.'),
  audience: z.string().trim().max(500),
  hue: z.string().trim().max(20),
  access: z.enum(['', 'open', 'closed', 'information-only']),
  allowRota: z.boolean(),
  isPrivate: z.boolean(),
  /** Men only or women only; empty for everyone. */
  gender: z.enum(['', 'MALE', 'FEMALE']),
});

export type GroupValues = z.infer<typeof groupValuesSchema>;
const groupSchema = z.object({
  id: z.string().min(1),
  slug: z.string().nullable(),
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  leader: z.string(),
  activities: z.string(),
  image: z.string().nullable(),
  audience: z.string().nullable(),
  hue: z.string().nullable(),
  access: z.enum(['', 'open', 'closed', 'information-only']),
  leaderMemberId: z.string().nullable().optional(),
  allowRota: z.boolean().optional(),
  isPrivate: z.boolean().optional(),
  gender: z.enum(['MALE', 'FEMALE']).nullable().optional(),
  /** How many people are waiting to join; only for admins who approve them. */
  pendingRequests: z.number().int().nonnegative().optional(),
});
export type Group = z.infer<typeof groupSchema>;
export function groupFormSchema(group: Group | null) {
  return groupValuesSchema.superRefine((values, ctx) => {
    for (const [field, label] of [
      ['name', 'name'],
      ['tagline', 'tagline'],
      ['description', 'description'],
      ['leader', 'leader'],
      ['activities', 'activities'],
      ['access', 'membership'],
    ] as const) {
      if (!values[field] && (!group || group[field] !== '')) {
        ctx.addIssue({
          code: 'custom',
          path: [field],
          message: `Enter ${label}.`,
        });
      }
    }
  });
}
const personSchema = z.object({
  id: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  photoUrl: z.string().nullable().optional(),
});
const groupPersonSchema = z.object({ member: personSchema });
export type GroupPerson = z.infer<typeof groupPersonSchema>;
const memberPageSchema = z.object({
  data: z.array(z.object({ id: z.string(), name: z.string() })),
  page: z.number(),
  totalPages: z.number(),
});

const groupPath = (id: string) => `groups/${encodeURIComponent(id)}`;
const personPath = (id: string, memberId: string) =>
  `${groupPath(id)}/members/${encodeURIComponent(memberId)}`;
const requestPath = (id: string, memberId: string) =>
  `${groupPath(id)}/requests/${encodeURIComponent(memberId)}`;

export async function listGroups() {
  return z.array(groupSchema).parse(await authenticatedRequest<unknown>('groups'));
}

export async function getGroup(id: string) {
  return groupSchema.parse(await authenticatedRequest<unknown>(groupPath(id)));
}

export async function saveGroup(values: GroupValues, group?: Group) {
  const body: Partial<GroupValues> = {};
  for (const field of Object.keys(values) as (keyof GroupValues)[]) {
    if (
      !group ||
      values[field] !==
        (field === 'allowRota' || field === 'isPrivate'
          ? Boolean(group[field])
          : (group[field] ?? ''))
    ) {
      Object.assign(body, {
        [field]: field === 'gender' ? values.gender || null : values[field],
      });
    }
  }
  return groupSchema.parse(
    await authenticatedRequest<unknown>(
      group ? groupPath(group.id) : 'groups',
      group ? 'PATCH' : 'POST',
      body,
    ),
  );
}

/** Makes a member the group's leader (they join it if needed), or clears the leader. */
export async function setGroupLeader(id: string, memberId: string | null) {
  return groupSchema.parse(
    await authenticatedRequest<unknown>(groupPath(id), 'PATCH', {
      leaderMemberId: memberId,
    }),
  );
}

export function archiveGroup(id: string) {
  return authenticatedRequest<null>(groupPath(id), 'DELETE');
}

export function deleteGroup(id: string) {
  return authenticatedRequest<null>(`${groupPath(id)}/permanent`, 'DELETE');
}

export async function listGroupMembers(id: string) {
  return z
    .array(groupPersonSchema)
    .parse(await authenticatedRequest<unknown>(`${groupPath(id)}/members`));
}

export async function listGroupRequests(id: string) {
  return z
    .array(groupPersonSchema)
    .parse(await authenticatedRequest<unknown>(`${groupPath(id)}/requests`));
}

export async function searchMembers(search: string, page: number) {
  const query = new URLSearchParams({
    page: String(page),
    pageSize: String(PAGE_SIZE),
    search,
  });
  return memberPageSchema.parse(await authenticatedRequest<unknown>(`members?${query}`));
}

export function addGroupMember(id: string, memberId: string) {
  return authenticatedRequest<null>(personPath(id, memberId), 'PUT');
}

export function removeGroupMember(id: string, memberId: string) {
  return authenticatedRequest<null>(personPath(id, memberId), 'DELETE');
}

export function resolveGroupRequest(id: string, memberId: string, approve: boolean) {
  return authenticatedRequest<null>(
    approve ? `${requestPath(id, memberId)}/approve` : requestPath(id, memberId),
    approve ? 'POST' : 'DELETE',
  );
}
