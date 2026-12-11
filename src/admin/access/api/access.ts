import { z } from 'zod';
import { PAGE_SIZE } from '../../../common/components/pageSize';
import { authenticatedRequest } from '../../../common/auth/session';

const accountPageSchema = z.object({
  data: z.array(
    z.object({
      id: z.string().uuid(),
      email: z.string(),
      firstName: z.string().nullable(),
      lastName: z.string().nullable(),
      role: z.string().optional(),
      roles: z.array(z.string()).optional(),
      permissionProfiles: z.array(z.string()).optional(),
    }),
  ),
  page: z.number().int().positive(),
  totalPages: z.number().int().nonnegative(),
});

export async function searchAccessAccounts(search: string, page: number) {
  const query = new URLSearchParams(
    search.trim()
      ? {
          search: search.trim(),
          page: String(page),
          pageSize: String(PAGE_SIZE),
        }
      : { page: String(page), pageSize: String(PAGE_SIZE) },
  );
  const result = accountPageSchema.parse(
    await authenticatedRequest<unknown>(`access/users?${query}`),
  );
  return {
    accounts: result.data.map((account) => ({
      id: account.id,
      email: account.email,
      name: [account.firstName, account.lastName].filter(Boolean).join(' ') || 'Name not provided',
      ...(account.role
        ? {
            role: account.role,
            ...(account.roles ? { roles: account.roles } : {}),
            permissionProfiles: account.permissionProfiles ?? [],
          }
        : {}),
    })),
    page: result.page,
    totalPages: result.totalPages,
  };
}
