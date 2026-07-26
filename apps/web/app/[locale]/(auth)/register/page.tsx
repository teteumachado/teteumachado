import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'
import { RegisterForm } from '@/components/auth/register-form'

export async function generateMetadata(): Promise<Metadata> {
  const siteT = await getTranslations('site')
  const t = await getTranslations('auth.register')
  return {
    title: `${t('title')} | ${siteT('title')}`,
  }
}

export default async function RegisterPage(props: {
  searchParams: Promise<{ invite?: string }>
}) {
  const searchParams = await props.searchParams
  const inviteToken = searchParams.invite
  const t = await getTranslations('auth.register')

  if (!inviteToken) {
    return (
      <div className="relative isolate flex flex-col items-center">
        <p className="mt-4 mb-4 text-xl font-semibold tracking-tight">
          {t('title')}
        </p>
        <p className="text-center text-sm text-muted-foreground">
          {t('missingToken')}
        </p>
      </div>
    )
  }

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/invites/${inviteToken}`,
  )

  if (!res.ok) {
    return (
      <div className="relative isolate flex flex-col items-center">
        <p className="mt-4 mb-4 text-xl font-semibold tracking-tight">
          {t('title')}
        </p>
        <p className="text-center text-sm text-muted-foreground">
          {t('invalidToken')}
        </p>
      </div>
    )
  }

  const data = await res.json()

  return (
    <div className="relative isolate flex flex-col items-center">
      <p className="mt-4 mb-4 text-xl font-semibold tracking-tight">
        {t('title')}
      </p>
      <RegisterForm
        email={data.email as string}
        inviteToken={inviteToken}
      />
    </div>
  )
}
