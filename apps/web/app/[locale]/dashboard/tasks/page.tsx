import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import { TasksView } from '@/components/tasks/list'

export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getTranslations('site')
  const t = await getTranslations('dashboard.nav')
  return {
    title: `${t('tasks')} | ${siteT('title')}`,
  }
}

const TasksPage = () => {
  return <TasksView />
}

export default TasksPage
