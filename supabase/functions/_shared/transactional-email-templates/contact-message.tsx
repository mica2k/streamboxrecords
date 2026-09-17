import * as React from 'npm:react@18.3.1'
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  name?: string
  email?: string
  subject?: string
  message?: string
  lang?: string
}

const Email = ({ name, email, subject, message }: Props) => (
  <Html lang="fr" dir="ltr">
    <Head />
    <Preview>{`Nouveau message de ${name || 'un visiteur'}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>STREAMBOX RECORDS</Text>
        <Heading style={h1}>Nouveau message</Heading>
        <Section style={card}>
          <Text style={label}>EXPÉDITEUR</Text>
          <Text style={line}>{name}</Text>
          <Text style={line}>{email}</Text>
        </Section>
        <Section style={card}>
          <Text style={label}>OBJET</Text>
          <Text style={line}>{subject}</Text>
        </Section>
        <Section style={card}>
          <Text style={label}>MESSAGE</Text>
          <Text style={{ ...line, whiteSpace: 'pre-wrap' }}>{message}</Text>
        </Section>
        <Hr style={hr} />
        <Text style={footer}>Répondez directement à {email}.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Props) => `Contact — ${data?.subject || 'Nouveau message'}`,
  displayName: 'Notification interne — contact',
  to: 'pascal@streambox.be',
  previewData: {
    name: 'Marie Dupont',
    email: 'marie@example.com',
    subject: 'Projet musical',
    message: 'Bonjour, je souhaiterais vous présenter mon projet.',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif', color: '#111111' }
const container = { padding: '32px 28px', maxWidth: '600px' }
const brand = { fontSize: '12px', letterSpacing: '3px', color: '#B6904B', margin: '0 0 20px' }
const h1 = { fontSize: '24px', margin: '0 0 16px', color: '#111111' }
const card = { border: '1px solid #eaeaea', borderRadius: '10px', padding: '16px 18px', margin: '16px 0' }
const label = { fontSize: '11px', letterSpacing: '2px', color: '#777777', margin: '0 0 8px' }
const line = { fontSize: '14px', lineHeight: '22px', margin: '0 0 4px', color: '#222222' }
const hr = { borderColor: '#eaeaea', margin: '24px 0 14px' }
const footer = { fontSize: '12px', color: '#777777', margin: 0 }