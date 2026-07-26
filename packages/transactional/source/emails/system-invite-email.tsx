import * as React from 'react'
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Tailwind,
  Text,
} from 'react-email'

interface SystemInviteEmailProps {
  inviteLink: string
  invitedBy: string
}

export function SystemInviteEmail({
  inviteLink,
  invitedBy,
}: SystemInviteEmailProps) {
  const previewText = `${invitedBy} convidou você para acessar a plataforma`

  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Tailwind>
        <Body className="bg-white my-auto mx-auto font-sans">
          <Container className="border border-solid border-[#eaeaea] rounded my-[40px] mx-auto p-[20px] w-[465px]">
            <Heading className="text-black text-[24px] font-normal text-center p-0 my-[30px] mx-0">
              Convite de acesso
            </Heading>
            <Text className="text-black text-[14px] leading-[24px]">
              Você foi convidado por <strong>{invitedBy}</strong> para acessar a
              plataforma.
            </Text>
            <Text className="text-black text-[14px] leading-[24px]">
              Clique no botão abaixo para criar sua conta. Este convite expira
              em 24 horas.
            </Text>
            <Section className="text-center mt-[32px] mb-[32px]">
              <Button
                className="bg-[#000000] rounded text-white text-[12px] font-semibold no-underline text-center px-4 py-3"
                href={inviteLink}
              >
                Criar conta
              </Button>
            </Section>
            <Text className="text-black text-[14px] leading-[24px]">
              ou copie e cole esta URL no seu navegador:{' '}
              <Link href={inviteLink} className="text-blue-600 no-underline">
                {inviteLink}
              </Link>
            </Text>
            <Hr className="border border-solid border-[#eaeaea] my-[26px] mx-0 w-full" />
            <Text className="text-[#666666] text-[12px] leading-[24px]">
              Se você não esperava este convite, ignore este email.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

export default SystemInviteEmail
