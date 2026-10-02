import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props { code?: string; nom?: string }

const Email = ({ code, nom }: Props) => (
  <Html lang="fr" dir="ltr">
    <Head />
    <Preview>{`Votre code de récupération SBR : ${code || ''}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>SBR · SÉLECTION</Text>
        <Heading style={h1}>Code de récupération</Heading>
        <Text style={p}>Bonjour {nom || ''}, voici votre code. Il est valable 10 minutes et ne fonctionne qu'une seule fois.</Text>
        <Text style={codeStyle}>{code}</Text>
        <Text style={small}>Si vous n'avez rien demandé, ignorez ce message.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'SBR · Code de récupération',
  displayName: 'Code de récupération sélection',
  previewData: { code: '123456', nom: 'Michael' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif', color: '#111111' }
const container = { padding: '32px 28px', maxWidth: '600px' }
const brand = { fontSize: '12px', letterSpacing: '3px', color: '#B6904B', margin: '0 0 20px' }
const h1 = { fontSize: '22px', margin: '0 0 16px', color: '#111111' }
const p = { fontSize: '14px', lineHeight: '22px', color: '#222222', margin: '0 0 20px' }
const codeStyle = { fontSize: '32px', letterSpacing: '8px', fontWeight: 'bold' as const, color: '#111111', margin: '0 0 20px' }
const small = { fontSize: '12px', color: '#888888', margin: '24px 0 0' }
