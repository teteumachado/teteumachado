import { useQuery } from '@tanstack/react-query'
import { projectDetailResponseSchema } from '@workspace/transactional/schemas'

export const useProject = (id: string) => {
  return useQuery({
    queryKey: ['projects', id],
    queryFn: async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/${id}`,
        { credentials: 'include' }
      )
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const json = await res.json()
      return projectDetailResponseSchema.parse(json)
    },
  })
}
