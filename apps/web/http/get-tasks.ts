import { useQuery } from '@tanstack/react-query'
import { tasksListResponseSchema } from '@workspace/transactional/schemas'

type TaskFilters = {
  projectId?: string
  assigneeId?: string
  status?: string
  type?: string
  priority?: string
}

export const useTasks = (filters: TaskFilters = {}) => {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value) params.set(key, value)
  }
  const query = params.toString()

  return useQuery({
    queryKey: ['tasks', filters],
    queryFn: async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tasks${query ? `?${query}` : ''}`,
        { credentials: 'include' }
      )
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const json = await res.json()
      return tasksListResponseSchema.parse(json)
    },
  })
}
