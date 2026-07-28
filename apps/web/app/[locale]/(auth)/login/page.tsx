import { LoginForm } from '@/components/auth/login-form'
import { getTranslations } from 'next-intl/server'
import type { Metadata } from 'next'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.login')
  return {
    title: t('title'),
  }
}

export default async function LoginPage() {
  const t = await getTranslations('auth.login')
  return (
    <div className="relative isolate flex flex-col items-center">
      <p className="mt-4 mb-4 text-xl font-semibold tracking-tight">
        {t('title')}
      </p>
      <LoginForm />
    </div>
  )
}
