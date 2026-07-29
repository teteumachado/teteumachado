'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'

export const useDeleteContact = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (contactId: string) => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/contacts/${contactId}`,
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
      queryClient.invalidateQueries({ queryKey: ['contacts'] })
    },
  })
}
