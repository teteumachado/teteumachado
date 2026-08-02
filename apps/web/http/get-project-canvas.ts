import { useQuery } from '@tanstack/react-query'
import { projectCanvasSchema } from '@workspace/transactional/schemas'

export const useProjectCanvas = (id: string) => {
  return useQuery({
    queryKey: ['projects', id, 'canvas'],
    queryFn: async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/${id}/canvas`,
        { credentials: 'include' }
      )
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const json = await res.json()
      return projectCanvasSchema.nullable().parse(json)
    },
  })
}
