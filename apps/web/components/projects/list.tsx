'use client'

import { useProjects } from '@/http/get-projects'

export const ProjectsList = () => {
  const { data, isLoading, error, isError } = useProjects()

  if (isLoading) return <p>carregando...</p>
  if (isError) return <p>erro: {error.message}</p>

  return (
    <div className="flex flex-col gap-2">
      {Array.isArray(data) && data.map((p, i) => (
        <div key={i} className="flex gap-1">
          <p>{p.name}</p>
          <p>{p.id}</p>
        </div>
      ))}
    </div>
  )
}
