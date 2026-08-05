'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { projectMemberResponseSchema } from '@workspace/transactional/schemas'
import type { z } from 'zod'

type ProjectMemberRole = z.infer<typeof projectMemberResponseSchema>['role']

export const useUpdateProjectMemberRole = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      projectId,
      memberId,
      role,
    }: {
      projectId: string
      memberId: string
      role: ProjectMemberRole
    }) => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/${projectId}/members/${memberId}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ role }),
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
