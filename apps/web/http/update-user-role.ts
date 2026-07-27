'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  updateUserRoleBodySchema,
  userRoleSchema,
} from '@workspace/transactional/schemas'
import type { z } from 'zod'

type UpdateRoleInput = z.infer<typeof updateUserRoleBodySchema>

export const useUpdateUserRole = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      userId,
      role,
    }: {
      userId: string
      role: z.infer<typeof userRoleSchema>
    }) => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/role`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ role } satisfies UpdateRoleInput),
        }
      )
      if (!res.ok) {
        const error = await res
          .json()
          .catch(() => ({ message: 'Erro desconhecido' }))
        throw new Error(error.message ?? `API error: ${res.status}`)
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}
