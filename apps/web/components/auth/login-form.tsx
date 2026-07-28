'use client'

import * as React from 'react'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import { toast } from 'sonner'
import { IconMail, IconLock } from '@tabler/icons-react'
import { authClient } from '@/lib/auth-client'
import { toFieldErrors } from '@/lib/form-errors'

export function LoginForm() {
  const router = useRouter()
  const t = useTranslations('auth.login')

  const formSchema = React.useMemo(
    () =>
      z.object({
        email: z.string().email(t('validation.email')),
        password: z
          .string()
          .min(8, t('validation.passwordMin'))
          .max(32, t('validation.passwordMax')),
      }),
    [t]
  )

  const form = useForm({
    defaultValues: { email: '', password: '' },
    validators: { onSubmit: formSchema },
    onSubmit: async ({ value }) => {
      await authClient.signIn.email(
        {
          email: value.email,
          password: value.password,
        },
        {
          onError(context) {
            toast.error(context.error.message)
          },
          onSuccess() {
            toast.success(t('success'))
            router.push('/dashboard')
          },
        }
      )
    },
  })

  return (
    <div className="w-full">
      <form
        id="login-form"
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          form.handleSubmit()
        }}
      >
        <div className="flex flex-col gap-4">
          <form.Field name="email">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <div
                  className="flex flex-col gap-1.5"
                  data-invalid={isInvalid || undefined}
                >
                  <label
                    htmlFor={field.name}
                    className="text-sm font-medium tracking-tight text-foreground"
                  >
                    {t('email')}
                  </label>
                  <div className="relative">
                    <IconMail className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid || undefined}
                      placeholder={t('emailPlaceholder')}
                      autoComplete="email"
                      className="pl-8"
                    />
                  </div>
                  {isInvalid && (
                    <p className="text-xs text-destructive">
                      {toFieldErrors(field.state.meta.errors)
                        .map((error) => error?.message)
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  )}
                </div>
              )
            }}
          </form.Field>
          <form.Field name="password">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <div
                  className="flex flex-col gap-1.5"
                  data-invalid={isInvalid || undefined}
                >
                  <label
                    htmlFor={field.name}
                    className="text-sm font-medium tracking-tight text-foreground"
                  >
                    {t('password')}
                  </label>
                  <div className="relative">
                    <IconLock className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid || undefined}
                      type="password"
                      placeholder={t('passwordPlaceholder')}
                      autoComplete="current-password"
                      className="pl-8"
                    />
                  </div>
                  {isInvalid && (
                    <p className="text-xs text-destructive">
                      {toFieldErrors(field.state.meta.errors)
                        .map((error) => error?.message)
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  )}
                </div>
              )
            }}
          </form.Field>
        </div>
      </form>
      <Button type="submit" form="login-form" size="lg" className="mt-6 w-full">
        {t('signIn')}
      </Button>
    </div>
  )
}
