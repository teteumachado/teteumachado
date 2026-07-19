import { useQuery } from '@tanstack/react-query'
import { projectsListResponseSchema } from '@workspace/transactional/schemas'

export const useProjects = () => {
  return useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/projects`, {
        credentials: 'include',
      })
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const json = await res.json()
      return projectsListResponseSchema.parse(json)
    },
  })
}
