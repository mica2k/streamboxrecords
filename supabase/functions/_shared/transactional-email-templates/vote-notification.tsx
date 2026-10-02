import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Preview, Section, Text } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  semaine?: string
  artiste?: string
  id?: string
  investisseur?: string
  date?: string
}

const Email = ({ semaine, artiste, id, investisseur, date }: Props) => (
  <Html lang="fr" dir="ltr">
    <Head />
    <Preview>{`Nouveau vote : ${artiste || ''}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>SBR · SÉLECTION</Text>
        <Heading style={h1}>Nouveau vote « Je signerais »</Heading>
        <Section style={card}>
          <Text style={line}><b>Semaine :</b> {semaine}</Text>
          <Text style={line}><b>Artiste :</b> {artiste} [{id}]</Text>
          <Text style={line}><b>Investisseur :</b> {investisseur}</Text>
          <Text style={line}><b>Date :</b> {date}</Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (d: Props) => `Vote SBR S${d?.semaine ?? ''} : ${d?.artiste ?? ''} [${d?.id ?? ''}] ${d?.investisseur ?? ''}`,
  displayName: 'Notification interne — vote sélection',
  to: 'michael@streambox.be',
  previewData: { semaine: '40', artiste: 'Artiste', id: 'A01', investisseur: 'Jean Dupont', date: '2026-10-02' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Helvetica, Arial, sans-serif', color: '#111111' }
const container = { padding: '32px 28px', maxWidth: '600px' }
const brand = { fontSize: '12px', letterSpacing: '3px', color: '#B6904B', margin: '0 0 20px' }
const h1 = { fontSize: '22px', margin: '0 0 16px', color: '#111111' }
const card = { border: '1px solid #eaeaea', borderRadius: '10px', padding: '16px 18px' }
const line = { fontSize: '14px', lineHeight: '22px', margin: '0 0 4px', color: '#222222' }
