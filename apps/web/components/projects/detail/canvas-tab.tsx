'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import '@excalidraw/excalidraw/index.css'
import { useProjectCanvas } from '@/http/get-project-canvas'
import { useUpdateProjectCanvas } from '@/http/update-project-canvas'
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'

const Excalidraw = dynamic(
  () =>
    import('@excalidraw/excalidraw').then((mod) => {
      return mod.Excalidraw
    }),
  { ssr: false }
)

type SaveState = 'idle' | 'saving' | 'saved'

export function CanvasTab({
  projectId,
  canEdit,
}: {
  projectId: string
  canEdit: boolean
}) {
  const t = useTranslations('dashboard.projects.detail')
  const { data, isLoading } = useProjectCanvas(projectId)
  const { mutate } = useUpdateProjectCanvas(projectId)
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const apiRef = useRef<ExcalidrawImperativeAPI | null>(null)

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [])

  if (isLoading)
    return <p className="text-sm text-muted-foreground">{t('canvasLoading')}</p>

  return (
    <div className="space-y-2">
      <div className="flex h-[70vh] items-center justify-center overflow-hidden rounded-lg border">
        <Excalidraw
          viewModeEnabled={!canEdit}
          initialData={
            data?.scene?.elements
              ? ({ elements: data.scene.elements } as unknown as {
                  elements: never
                })
              : undefined
          }
          excalidrawAPI={(api) => {
            apiRef.current = api
          }}
          onChange={(elements) => {
            if (saveTimer.current) clearTimeout(saveTimer.current)
            setSaveState('saving')
            saveTimer.current = setTimeout(() => {
              mutate(
                { scene: { elements } as unknown as Record<string, unknown> },
                {
                  onSuccess: () => setSaveState('saved'),
                  onError: (err) => {
                    setSaveState('idle')
                    toast.error(`${t('canvasSaveError')}: ${err.message}`)
                  },
                }
              )
            }, 1000)
          }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {saveState === 'saving' && t('canvasSaving')}
        {saveState === 'saved' && t('canvasSaved')}
      </p>
    </div>
  )
}
