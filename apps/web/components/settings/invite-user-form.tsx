'use client'

import * as React from 'react'
import { useForm } from '@tanstack/react-form'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@workspace/ui/components/button'
import { Input } from '@workspace/ui/components/input'
import { Skeleton } from '@workspace/ui/components/skeleton'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@workspace/ui/components/card'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@workspace/ui/components/field'
import { authClient } from '@/lib/auth-client'
import { useIsClient } from '@/lib/use-is-client'
import { toFieldErrors } from '@/lib/form-errors'

export function InviteUserForm() {
  const isClient = useIsClient()
  const { data: session, isPending } = authClient.useSession()

  const user = session?.user as { systemRole?: string } | undefined
  const role = user?.systemRole
  const isAdmin = role === 'OWNER' || role === 'ADMIN'

  const formSchema = React.useMemo(
    () =>
      z.object({
        email: z.string().email('Informe um email válido.'),
      }),
    []
  )

  const form = useForm({
    defaultValues: { email: '' },
    validators: { onSubmit: formSchema },
    onSubmit: async ({ value }) => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/invites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: value.email }),
      })

      if (!res.ok) {
        const error = await res.json()
        toast.error(error.message ?? 'Erro ao enviar convite.')
        return
      }

      toast.success('Convite enviado com sucesso.')
      form.reset()
    },
  })

  if (!isClient || isPending) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Convidar usuário</CardTitle>
          <CardDescription>
            Envie um convite por email para que o usuário possa se registrar.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-72" />
          <Skeleton className="h-10 w-full max-w-sm" />
        </CardContent>
      </Card>
    )
  }

  if (!session || !isAdmin) {
    return null
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Convidar usuário</CardTitle>
        <CardDescription>
          Envie um convite por email para que o usuário possa se registrar.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="w-full max-w-sm">
          <form
            id="invite-form"
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
            }}
          >
            <FieldGroup>
              <form.Field name="email">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid || undefined}>
                      <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid || undefined}
                        placeholder="email@exemplo.com"
                        type="email"
                        autoComplete="email"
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
          <Button
            type="submit"
            form="invite-form"
            size="lg"
            className="mt-4 w-full"
          >
            Enviar convite
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
