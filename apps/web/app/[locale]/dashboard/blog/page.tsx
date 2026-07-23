import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getTranslations('site')
  const t = await getTranslations('blog')
  return {
    title: `${t('title')} | ${siteT('title')}`,
  }
}

const BlogPage = () => {
  return null
}

export default BlogPage
