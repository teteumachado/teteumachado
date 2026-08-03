import { useQuery } from '@tanstack/react-query'
import { projectMembersListResponseSchema } from '@workspace/transactional/schemas'

export const useProjectMembers = (projectId: string | null) => {
  return useQuery({
    queryKey: ['projects', projectId, 'members'],
    enabled: !!projectId,
    queryFn: async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/${projectId}/members`,
        { credentials: 'include' }
      )
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const json = await res.json()
      return projectMembersListResponseSchema.parse(json)
    },
  })
}
