'use client'

import * as React from 'react'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@workspace/ui/components/field'
import { toast } from 'sonner'
import { IconUser, IconMail, IconLock } from '@tabler/icons-react'
import { authClient } from '@/lib/auth-client'
import { toFieldErrors } from '@/lib/form-errors'

export function RegisterForm({
  email,
  inviteToken,
}: {
  email: string
  inviteToken: string
}) {
  const router = useRouter()
  const t = useTranslations('auth.register')

  const formSchema = React.useMemo(
    () =>
      z
        .object({
          name: z
            .string()
            .min(3, t('validation.nameMin'))
            .max(60, t('validation.nameMax')),
          email: z.string().email(t('validation.email')),
          password: z
            .string()
            .min(8, t('validation.passwordMin'))
            .max(32, t('validation.passwordMax')),
          confirmPassword: z.string(),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: t('validation.passwordMatch'),
          path: ['confirmPassword'],
        }),
    [t]
  )

  const form = useForm({
    defaultValues: { name: '', email, password: '', confirmPassword: '' },
    validators: { onSubmit: formSchema },
    onSubmit: async ({ value }) => {
      await authClient.signUp.email(
        {
          name: value.name,
          email: value.email,
          password: value.password,
          inviteToken,
        } as any,
        {
          onError(context) {
            toast.error(context.error.message)
          },
          onSuccess() {
            toast.success(t('success'))
            router.push('/login')
          },
        }
      )
    },
  })

  return (
    <div className="w-full">
      <form
        id="register-form"
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field name="name">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid || undefined}>
                  <FieldLabel htmlFor={field.name}>{t('name')}</FieldLabel>
                  <div className="relative">
                    <IconUser className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid || undefined}
                      placeholder={t('namePlaceholder')}
                      autoComplete="name"
                      className="pl-8"
                    />
                  </div>
                  {isInvalid && (
                    <FieldError
                      errors={toFieldErrors(field.state.meta.errors)}
                    />
                  )}
                </Field>
              )
            }}
          </form.Field>

          <form.Field name="email">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid || undefined}>
                  <FieldLabel htmlFor={field.name}>{t('email')}</FieldLabel>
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
                      readOnly
                      className="pl-8"
                    />
                  </div>
                  {isInvalid && (
                    <FieldError
                      errors={toFieldErrors(field.state.meta.errors)}
                    />
                  )}
                </Field>
              )
            }}
          </form.Field>

          <form.Field name="password">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid || undefined}>
                  <FieldLabel htmlFor={field.name}>{t('password')}</FieldLabel>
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
                      autoComplete="new-password"
                      className="pl-8"
                    />
                  </div>
                  {isInvalid && (
                    <FieldError
                      errors={toFieldErrors(field.state.meta.errors)}
                    />
                  )}
                </Field>
              )
            }}
          </form.Field>

          <form.Field name="confirmPassword">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid || undefined}>
                  <FieldLabel htmlFor={field.name}>
                    {t('confirmPassword')}
                  </FieldLabel>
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
                      placeholder={t('confirmPasswordPlaceholder')}
                      autoComplete="new-password"
                      className="pl-8"
                    />
                  </div>
                  {isInvalid && (
                    <FieldError
                      errors={toFieldErrors(field.state.meta.errors)}
                    />
                  )}
                </Field>
              )
            }}
          </form.Field>
        </FieldGroup>
      </form>
      <Button
        type="submit"
        form="register-form"
        size="lg"
        className="mt-6 w-full"
      >
        {t('submit')}
      </Button>
    </div>
  )
}
