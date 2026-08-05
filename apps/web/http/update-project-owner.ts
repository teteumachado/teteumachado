'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { projectResponseSchema } from '@workspace/transactional/schemas'

export const useUpdateProjectOwner = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      projectId,
      ownerId,
    }: {
      projectId: string
      ownerId: string
    }) => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/${projectId}/owner`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ ownerId }),
        }
      )
      const json = await res.json().catch(() => null)
      if (!res.ok) throw new Error(json?.message ?? `API error: ${res.status}`)
      return projectResponseSchema.parse(json)
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      queryClient.invalidateQueries({
        queryKey: ['projects', variables.projectId],
      })
      queryClient.invalidateQueries({
        queryKey: ['projects', variables.projectId, 'members'],
      })
    },
  })
}
