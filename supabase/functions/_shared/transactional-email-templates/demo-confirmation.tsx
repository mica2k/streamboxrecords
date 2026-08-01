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

type Lang = 'en' | 'fr' | 'nl'

interface Props {
  artistName?: string
  projectTitle?: string
  lang?: Lang
}

const copy = {
  en: {
    preview: 'We received your demo submission',
    subject: 'We received your demo — Streambox Records',
    heading: 'Submission received',
    intro: (n: string) => `Hi ${n}, thank you for sending your music to Streambox Records.`,
    recap: 'Your submission',
    artist: 'Artist',
    project: 'Project',
    steps: 'What happens next',
    s1: 'Our A&R team listens to every submission, usually within 2 to 3 weeks.',
    s2: 'Shortlisted projects move on to an internal review.',
    s3: 'If there is a match, we contact you directly by email.',
    s4: 'No answer does not mean a definitive no — feel free to send us your next release.',
    outro: 'Please do not reply to this address.',
  },
  fr: {
    preview: 'Nous avons bien reçu votre candidature',
    subject: 'Candidature bien reçue — Streambox Records',
    heading: 'Candidature bien reçue',
    intro: (n: string) => `Bonjour ${n}, merci d'avoir envoyé votre musique à Streambox Records.`,
    recap: 'Votre envoi',
    artist: 'Artiste',
    project: 'Projet',
    steps: 'Les prochaines étapes',
    s1: "Notre équipe A&R écoute chaque candidature, généralement sous 2 à 3 semaines.",
    s2: 'Les projets présélectionnés passent en revue interne.',
    s3: "En cas de match, nous vous contactons directement par e-mail.",
    s4: "Une absence de réponse n'est pas un refus définitif — envoyez-nous votre prochaine sortie.",
    outro: 'Merci de ne pas répondre à cette adresse.',
  },
  nl: {
    preview: 'We hebben je inzending goed ontvangen',
    subject: 'Inzending goed ontvangen — Streambox Records',
    heading: 'Inzending ontvangen',
    intro: (n: string) => `Hallo ${n}, bedankt om je muziek naar Streambox Records te sturen.`,
    recap: 'Je inzending',
    artist: 'Artiest',
    project: 'Project',
    steps: 'De volgende stappen',
    s1: 'Ons A&R-team beluistert elke inzending, meestal binnen 2 à 3 weken.',
    s2: 'Geselecteerde projecten gaan door naar een interne review.',
    s3: 'Bij een match nemen we rechtstreeks per e-mail contact met je op.',
    s4: 'Geen antwoord betekent geen definitieve nee — stuur ons gerust je volgende release.',
    outro: 'Gelieve niet te antwoorden op dit adres.',
  },
} as const

const pick = (lang?: string) => copy[(lang as Lang) in copy ? (lang as Lang) : 'en']

const Email = ({ artistName, projectTitle, lang }: Props) => {
  const t = pick(lang)
  return (
    <Html lang={lang || 'en'} dir="ltr">
      <Head />
      <Preview>{t.preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={brand}>STREAMBOX RECORDS</Text>
          <Heading style={h1}>{t.heading}</Heading>
          <Text style={text}>{t.intro(artistName || 'there')}</Text>

          <Section style={card}>
            <Text style={cardTitle}>{t.recap}</Text>
            <Text style={cardLine}>
              {t.artist}: {artistName || '—'}
            </Text>
            <Text style={cardLine}>
              {t.project}: {projectTitle || '—'}
            </Text>
          </Section>

          <Text style={stepsTitle}>{t.steps}</Text>
          <Text style={text}>1. {t.s1}</Text>
          <Text style={text}>2. {t.s2}</Text>
          <Text style={text}>3. {t.s3}</Text>
          <Text style={text}>4. {t.s4}</Text>

          <Hr style={hr} />
          <Text style={footer}>{t.outro}</Text>
          <Text style={footer}>Streambox Records — streambox-records.com</Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: Email,
  subject: (data: Props) => pick(data?.lang).subject,
  displayName: 'Demo submission confirmation',
  previewData: { artistName: 'Anwar', projectTitle: 'Lights', lang: 'en' },
} satisfies TemplateEntry

const main = {
  backgroundColor: '#ffffff',
  fontFamily: 'Helvetica, Arial, sans-serif',
  color: '#111111',
}
const container = { padding: '32px 28px', maxWidth: '560px' }
const brand = {
  fontSize: '12px',
  letterSpacing: '3px',
  color: '#D19A1F',
  margin: '0 0 20px',
}
const h1 = { fontSize: '26px', margin: '0 0 16px', color: '#111111' }
const text = { fontSize: '15px', lineHeight: '24px', margin: '0 0 10px', color: '#333333' }
const card = {
  border: '1px solid #eaeaea',
  borderRadius: '10px',
  padding: '16px 18px',
  margin: '20px 0',
}
const cardTitle = {
  fontSize: '11px',
  letterSpacing: '2px',
  textTransform: 'uppercase' as const,
  color: '#888888',
  margin: '0 0 8px',
}
const cardLine = { fontSize: '15px', margin: '0 0 4px', color: '#111111' }
const stepsTitle = { fontSize: '17px', margin: '24px 0 10px', color: '#111111' }
const hr = { borderColor: '#eaeaea', margin: '28px 0 16px' }
const footer = { fontSize: '12px', color: '#888888', margin: '0 0 4px' }