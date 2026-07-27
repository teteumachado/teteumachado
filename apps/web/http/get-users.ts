import { useQuery } from '@tanstack/react-query'
import { usersListResponseSchema } from '@workspace/transactional/schemas'

export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
        credentials: 'include',
      })
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const json = await res.json()
      return usersListResponseSchema.parse(json)
    },
  })
}
