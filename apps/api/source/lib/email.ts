import { Resend } from 'resend'
import { env } from '@config'
import type { ReactElement } from 'react'

const resend = new Resend(env.RESEND_API_KEY)

type SendEmailParams =
  | { to: string; subject: string; html: string }
  | { to: string; subject: string; react: ReactElement }

export async function sendEmail(params: SendEmailParams) {
  const { data, error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    to: params.to,
    subject: params.subject,
    ...('react' in params ? { react: params.react } : { html: params.html }),
  })

  if (error) {
    console.error('[email] failed to send:', error)
    throw new Error(`Failed to send email: ${error.message}`)
  }

  console.log('[email] sent to', params.to, 'id:', data?.id)
}
