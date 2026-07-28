'use client'

import * as React from 'react'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import { Button } from '@workspace/ui/components/button'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@workspace/ui/components/field'
import { Input } from '@workspace/ui/components/input'
import { Skeleton } from '@workspace/ui/components/skeleton'

import { authClient } from '@/lib/auth-client'
import { useIsClient } from '@/lib/use-is-client'
import { toFieldErrors } from '@/lib/form-errors'

export function ProfileForm() {
  const t = useTranslations('settings.profile')
  const isClient = useIsClient()
  const { data: session, isPending } = authClient.useSession()

  const formSchema = React.useMemo(
    () =>
      z.object({
        name: z.string().min(3, t('nameTooShort')).max(60, t('nameTooLong')),
      }),
    [t]
  )

  const form = useForm({
    defaultValues: {
      name: session?.user.name ?? '',
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      await authClient.updateUser(
        { name: value.name },
        {
          onError: (ctx) => {
            toast.error(ctx.error.message)
          },
          onSuccess: () => {
            toast.success(t('success'))
          },
        }
      )
    },
  })

  if (!isClient || isPending) {
    return (
      <div className="w-full space-y-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-10 w-full" />
        </div>
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  return (
    <div className="w-full">
      <form
        id="profile-form"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field name="name">
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid}>
                  <FieldLabel htmlFor={field.name}>{t('name')}</FieldLabel>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    placeholder={t('namePlaceholder')}
                    autoComplete="name"
                  />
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
      <Field orientation="horizontal">
        <Button
          type="submit"
          form="profile-form"
          size="lg"
          className="mt-6 w-full"
        >
          {t('submit')}
        </Button>
      </Field>
    </div>
  )
}
