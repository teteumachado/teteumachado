'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateContactSchema } from '@workspace/transactional/schemas'
import type { z } from 'zod'

type UpdateContactInput = z.infer<typeof updateContactSchema>

export const useUpdateContact = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string
      data: UpdateContactInput
    }) => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/contacts/${id}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(data),
        }
      )
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
    },
  })
}
