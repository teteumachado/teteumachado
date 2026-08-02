'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'

type UpdateProjectCanvasInput = {
  scene: Record<string, unknown>
}

export const useUpdateProjectCanvas = (id: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (data: UpdateProjectCanvasInput) => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/${id}/canvas`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(data),
        }
      )
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', id, 'canvas'] })
    },
  })
}
