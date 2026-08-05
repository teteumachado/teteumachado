'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'

export const useRemoveProjectMember = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      projectId,
      memberId,
    }: {
      projectId: string
      memberId: string
    }) => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/${projectId}/members/${memberId}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      )
      if (!res.ok) {
        const json = await res.json().catch(() => null)
        throw new Error(json?.message ?? `API error: ${res.status}`)
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['projects', variables.projectId, 'members'],
      })
    },
  })
}
