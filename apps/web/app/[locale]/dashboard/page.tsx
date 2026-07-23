import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getTranslations('site')
  const t = await getTranslations('dashboard.nav')
  return {
    title: `${t('dashboard')} | ${siteT('title')}`,
  }
}

const DashboardPage = () => {
  return null
}

export default DashboardPage
