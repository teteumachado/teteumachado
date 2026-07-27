'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'

export const useDeleteUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (userId: string) => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      )
      if (!res.ok) {
        const error = await res
          .json()
          .catch(() => ({ message: 'Erro desconhecido' }))
        throw new Error(error.message ?? `API error: ${res.status}`)
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}
