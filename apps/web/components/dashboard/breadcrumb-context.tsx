'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

type BreadcrumbContextValue = {
  dynamicLabels: Record<string, string>
  setLabel: (segment: string, label: string) => void
  removeLabel: (segment: string) => void
}

const BreadcrumbContext = createContext<BreadcrumbContextValue | null>(null)

export function BreadcrumbProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [dynamicLabels, setDynamicLabels] = useState<Record<string, string>>({})

  const setLabel = useCallback((segment: string, label: string) => {
    setDynamicLabels((prev) =>
      prev[segment] === label ? prev : { ...prev, [segment]: label }
    )
  }, [])

  const removeLabel = useCallback((segment: string) => {
    setDynamicLabels((prev) => {
      if (!(segment in prev)) return prev
      const next = { ...prev }
      delete next[segment]
      return next
    })
  }, [])

  const value = useMemo(
    () => ({ dynamicLabels, setLabel, removeLabel }),
    [dynamicLabels, setLabel, removeLabel]
  )

  return (
    <BreadcrumbContext.Provider value={value}>
      {children}
    </BreadcrumbContext.Provider>
  )
}

export function useBreadcrumbContext() {
  const context = useContext(BreadcrumbContext)
  if (!context) {
    throw new Error(
      'useBreadcrumbContext must be used within a BreadcrumbProvider'
    )
  }
  return context
}

export function useBreadcrumbLabel(segment: string, label: string) {
  const { setLabel, removeLabel } = useBreadcrumbContext()

  useEffect(() => {
    setLabel(segment, label)
    return () => removeLabel(segment)
  }, [segment, label, setLabel, removeLabel])
}
