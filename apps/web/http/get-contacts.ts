import { useQuery } from '@tanstack/react-query'
import { contactsListResponseSchema } from '@workspace/transactional/schemas'

export const useContacts = () => {
  return useQuery({
    queryKey: ['contacts'],
    queryFn: async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/contacts`, {
        credentials: 'include',
      })
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const json = await res.json()
      return contactsListResponseSchema.parse(json)
    },
  })
}
