import * as React from 'npm:react@18.3.1'
import { Body, Button, Container, Head, Heading, Html, Preview, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props { url?: string; nom?: string }

const Email = ({ url, nom }: Props) => (
  <Html lang="fr" dir="ltr">
    <Head />
    <Preview>Votre lien de connexion SBR (15 minutes)</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>SBR · SÉLECTION</Text>
        <Heading style={h1}>Code oublié</Heading>
        <Text style={p}>Bonjour {nom || ''}, voici votre lien de connexion. Il est valable 15 minutes et ne fonctionne qu'une seule fois.</Text>
        <Button href={url} style={btn}>Me connecter et choisir un nouveau code</Button>
        <Text style={small}>Si vous n'avez rien demandé, ignorez ce message.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: 'SBR · Lien de connexion (15 min)',
  displayName: 'Lien de connexion admin',
  to: 'michael@streambox.be',
  previewData: { url: 'https://streambox-records.com/selection?magic=xxx', nom: 'Michael' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif', color: '#111111' }
const container = { padding: '32px 28px', maxWidth: '600px' }
const brand = { fontSize: '12px', letterSpacing: '3px', color: '#B6904B', margin: '0 0 20px' }
const h1 = { fontSize: '22px', margin: '0 0 16px', color: '#111111' }
const p = { fontSize: '14px', lineHeight: '22px', color: '#222222', margin: '0 0 20px' }
const btn = { backgroundColor: '#111111', color: '#ffffff', borderRadius: '10px', padding: '12px 20px', fontSize: '14px', textDecoration: 'none' }
const small = { fontSize: '12px', color: '#888888', margin: '24px 0 0' }
