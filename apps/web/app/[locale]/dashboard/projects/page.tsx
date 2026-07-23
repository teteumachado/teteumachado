import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import { ProjectsList } from '@/components/projects/list'

export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getTranslations('site')
  const t = await getTranslations('dashboard.nav')
  return {
    title: `${t('projects')} | ${siteT('title')}`,
  }
}

const ProjectsPage = () => {
  return <ProjectsList />
}

export default ProjectsPage
