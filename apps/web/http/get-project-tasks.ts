import { useQuery } from '@tanstack/react-query'
import { tasksListResponseSchema } from '@workspace/transactional/schemas'

export const useProjectTasks = (projectId: string) => {
  return useQuery({
    queryKey: ['projects', projectId, 'tasks'],
    enabled: !!projectId,
    queryFn: async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/${projectId}/tasks`,
        { credentials: 'include' }
      )
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const json = await res.json()
      return tasksListResponseSchema.parse(json)
    },
  })
}
