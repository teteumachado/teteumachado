import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import { ContactsList } from '@/components/contacts/list'

export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getTranslations('site')
  const t = await getTranslations('dashboard.nav')
  return {
    title: `${t('contacts')} | ${siteT('title')}`,
  }
}

const ContactsPage = () => {
  return <ContactsList />
}

export default ContactsPage
