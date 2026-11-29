import { z } from 'zod'
import { authenticatedRequest } from '../auth/session'

const accountPageSchema = z.object({
  data: z.array(z.object({ id: z.string().uuid(), email: z.string(), firstName: z.string().nullable(), lastName: z.string().nullable() })),
  page: z.number().int().positive(),
  totalPages: z.number().int().nonnegative(),
})

export async function searchAccessAccounts(search: string, page: number) {
  const query = new URLSearchParams({ search, page: String(page), pageSize: '20' })
  const result = accountPageSchema.parse(await authenticatedRequest<unknown>(`access/users?${query}`))
  return {
    accounts: result.data.map((account) => ({
      id: account.id,
      email: account.email,
      name: [account.firstName, account.lastName].filter(Boolean).join(' ') || 'Name not provided',
    })),
    page: result.page,
    totalPages: result.totalPages,
  }
}
