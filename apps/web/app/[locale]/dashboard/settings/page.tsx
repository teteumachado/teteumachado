import { useTranslations } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import { ProfileForm } from '@/components/settings/profile-form'
import { InviteUserForm } from '@/components/settings/invite-user-form'

export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getTranslations('site')
  const t = await getTranslations('settings.profile')
  return {
    title: `${t('title')} | ${siteT('title')}`,
  }
}

export default function SettingsPage() {
  const t = useTranslations('settings.profile')

  return (
    <div className="max-w-md">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">
        {t('title')}
      </h1>
      <ProfileForm />
      <InviteUserForm />
    </div>
  )
}
