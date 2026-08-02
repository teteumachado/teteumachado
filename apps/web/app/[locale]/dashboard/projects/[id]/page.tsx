import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'

import { ProjectDetail } from '@/components/projects/detail/project-detail'

type Props = {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const siteT = await getTranslations('site')
  const t = await getTranslations('dashboard.nav')
  return {
    title: `${t('projects')} | ${siteT('title')}`,
  }
}

const ProjectPage = async ({ params }: Props) => {
  const { id } = await params
  return <ProjectDetail projectId={id} />
}

export default ProjectPage
