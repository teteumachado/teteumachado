import { useTranslations } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import { InviteUserForm } from '@/components/settings/invite-user-form'
import { UsersList } from '@/components/settings/team/users-list'

export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getTranslations('site')
  const t = await getTranslations('settings.sidebar')
  return {
    title: `${t('team')} | ${siteT('title')}`,
  }
}

export default function TeamSettingsPage() {
  const t = useTranslations('settings.sidebar')

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">
          {t('team')}
        </h1>
        <UsersList />
      </div>
      <InviteUserForm />
    </div>
  )
}
