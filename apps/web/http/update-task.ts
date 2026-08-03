'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateTaskSchema } from '@workspace/transactional/schemas'
import type { z } from 'zod'

type UpdateTaskInput = z.infer<typeof updateTaskSchema>

export const useUpdateTask = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateTaskInput }) => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tasks/${id}`,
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
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
  })
}
