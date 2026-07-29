'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createContactSchema } from '@workspace/transactional/schemas'
import type { z } from 'zod'

type CreateContactInput = z.infer<typeof createContactSchema>

export const useCreateContact = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: CreateContactInput) => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
    },
  })
}
