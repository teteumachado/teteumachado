'use client'

import * as React from 'react'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { useRouter } from '@/i18n/navigation'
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

export function RegisterForm({
  email,
  inviteToken,
}: {
  email: string
  inviteToken: string
}) {
  const router = useRouter()

  const formSchema = React.useMemo(
    () =>
      z
        .object({
          name: z
            .string()
            .min(3, 'O nome deve ter pelo menos 3 caracteres')
            .max(60, 'O nome deve ter no máximo 60 caracteres'),
          email: z.string().email(),
          password: z
            .string()
            .min(8, 'A senha deve ter pelo menos 8 caracteres')
            .max(32, 'A senha deve ter no máximo 32 caracteres'),
          confirmPassword: z.string(),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: 'As senhas não conferem',
          path: ['confirmPassword'],
        }),
    [],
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
              toast.success('Conta criada com sucesso.')
              router.push('/login')
            },
          },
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
                  <FieldLabel htmlFor={field.name}>Nome</FieldLabel>
                  <div className="relative">
                    <IconUser className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid || undefined}
                      placeholder="Seu nome"
                      autoComplete="name"
                      className="pl-8"
                    />
                  </div>
                  {isInvalid && (
                    <FieldError errors={field.state.meta.errors} />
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
                  <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                  <div className="relative">
                    <IconMail className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid || undefined}
                      placeholder="email@exemplo.com"
                      autoComplete="email"
                      readOnly
                      className="pl-8"
                    />
                  </div>
                  {isInvalid && (
                    <FieldError errors={field.state.meta.errors} />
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
                  <FieldLabel htmlFor={field.name}>Senha</FieldLabel>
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
                      placeholder="Mínimo 8 caracteres"
                      autoComplete="new-password"
                      className="pl-8"
                    />
                  </div>
                  {isInvalid && (
                    <FieldError errors={field.state.meta.errors} />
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
                    Confirmar senha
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
                      placeholder="Repita a senha"
                      autoComplete="new-password"
                      className="pl-8"
                    />
                  </div>
                  {isInvalid && (
                    <FieldError errors={field.state.meta.errors} />
                  )}
                </Field>
              )
            }}
          </form.Field>
        </FieldGroup>
      </form>
      <Button type="submit" form="register-form" size="lg" className="mt-6 w-full">
        Criar conta
      </Button>
    </div>
  )
}
