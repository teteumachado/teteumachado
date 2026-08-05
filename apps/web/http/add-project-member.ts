'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { projectMemberResponseSchema } from '@workspace/transactional/schemas'

export const useAddProjectMember = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      projectId,
      userId,
    }: {
      projectId: string
      userId: string
    }) => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/${projectId}/members`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ userId }),
        }
      )
      const json = await res.json().catch(() => null)
      if (!res.ok) throw new Error(json?.message ?? `API error: ${res.status}`)
      return projectMemberResponseSchema.parse(json)
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['projects', variables.projectId, 'members'],
      })
    },
  })
}
