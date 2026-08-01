import * as React from 'npm:react@18.3.1'
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

interface Props {
  artistName?: string
  realName?: string
  email?: string
  phone?: string
  city?: string
  country?: string
  projectTitle?: string
  genre?: string
  releaseStatus?: string
  releaseDate?: string
  musicLink?: string
  extraLink?: string
  instagram?: string
  tiktok?: string
  audience?: string
  message?: string
  audioUrl?: string
  lang?: string
}

const Row = ({ label, value }: { label: string; value?: string }) =>
  value ? (
    <Text style={line}>
      <span style={key}>{label} : </span>
      {/^https?:\/\//.test(value) ? (
        <Link href={value} style={link}>
          {value}
        </Link>
      ) : (
        value
      )}
    </Text>
  ) : null

const Email = (p: Props) => (
  <Html lang="fr" dir="ltr">
    <Head />
    <Preview>{`Nouvelle démo : ${p.artistName || 'Artiste'} — ${p.projectTitle || ''}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>STREAMBOX RECORDS</Text>
        <Heading style={h1}>Nouvelle candidature</Heading>

        <Section style={card}>
          <Text style={cardTitle}>Artiste</Text>
          <Row label="Nom d'artiste" value={p.artistName} />
          <Row label="Nom réel" value={p.realName} />
          <Row label="E-mail" value={p.email} />
          <Row label="Téléphone" value={p.phone} />
          <Row label="Ville" value={p.city} />
          <Row label="Pays" value={p.country} />
        </Section>

        <Section style={card}>
          <Text style={cardTitle}>Projet</Text>
          <Row label="Titre" value={p.projectTitle} />
          <Row label="Genre" value={p.genre} />
          <Row label="Statut" value={p.releaseStatus} />
          <Row label="Date de sortie" value={p.releaseDate} />
          <Row label="Lien musique" value={p.musicLink} />
          <Row label="Lien additionnel" value={p.extraLink} />
          <Row label="Fichier audio" value={p.audioUrl} />
        </Section>

        <Section style={card}>
          <Text style={cardTitle}>Réseaux</Text>
          <Row label="Instagram" value={p.instagram} />
          <Row label="TikTok" value={p.tiktok} />
          <Row label="Audience" value={p.audience} />
        </Section>

        {p.message ? (
          <Section style={card}>
            <Text style={cardTitle}>Message</Text>
            <Text style={line}>{p.message}</Text>
          </Section>
        ) : null}

        <Hr style={hr} />
        <Text style={footer}>
          Répondez directement à l'artiste sur {p.email || 'son adresse e-mail'}.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: Email,
  subject: (data: Props) =>
    `Nouvelle démo — ${data?.artistName || 'Artiste'}${data?.projectTitle ? ` (${data.projectTitle})` : ''}`,
  displayName: 'Notification interne — nouvelle démo',
  previewData: {
    artistName: 'Anwar',
    projectTitle: 'Lights',
    email: 'artist@example.com',
    musicLink: 'https://open.spotify.com/track/xyz',
  },
} satisfies TemplateEntry

const main = {
  backgroundColor: '#ffffff',
  fontFamily: 'Helvetica, Arial, sans-serif',
  color: '#111111',
}
const container = { padding: '32px 28px', maxWidth: '600px' }
const brand = { fontSize: '12px', letterSpacing: '3px', color: '#D19A1F', margin: '0 0 20px' }
const h1 = { fontSize: '24px', margin: '0 0 16px', color: '#111111' }
const card = {
  border: '1px solid #eaeaea',
  borderRadius: '10px',
  padding: '16px 18px',
  margin: '16px 0',
}
const cardTitle = {
  fontSize: '11px',
  letterSpacing: '2px',
  textTransform: 'uppercase' as const,
  color: '#888888',
  margin: '0 0 8px',
}
const line = { fontSize: '14px', lineHeight: '22px', margin: '0 0 4px', color: '#222222' }
const key = { color: '#888888' }
const link = { color: '#D19A1F' }
const hr = { borderColor: '#eaeaea', margin: '24px 0 14px' }
const footer = { fontSize: '12px', color: '#888888', margin: '0 0 4px' }