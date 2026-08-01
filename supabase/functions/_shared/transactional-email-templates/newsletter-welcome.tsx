import * as React from 'npm:react@18.3.1'
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

type Lang = 'en' | 'fr' | 'nl'

interface Props {
  email?: string
  lang?: Lang
}

const copy = {
  en: {
    preview: 'Welcome to the Streambox Records mailing list',
    subject: 'Welcome — Streambox Records',
    heading: 'You are on the list',
    intro: 'Thank you for signing up. You will be the first to know about new releases, open submission calls and label news.',
    promise: 'What to expect',
    p1: 'Release announcements before they go public.',
    p2: 'Calls for demo submissions when our A&R window opens.',
    p3: 'No spam — only news that matters.',
    outro: 'If you did not sign up, you can ignore this email.',
  },
  fr: {
    preview: 'Bienvenue sur la liste de diffusion de Streambox Records',
    subject: 'Bienvenue — Streambox Records',
    heading: 'Vous êtes inscrit',
    intro: "Merci de votre inscription. Vous serez informé·e en avant-première des nouvelles sorties, des appels à candidature et des actualités du label.",
    promise: 'Ce que vous recevrez',
    p1: 'Les annonces de sorties avant leur publication publique.',
    p2: 'Les appels à démos quand notre fenêtre A&R est ouverte.',
    p3: 'Pas de spam — seulement l\'essentiel.',
    outro: 'Si vous ne vous êtes pas inscrit·e, vous pouvez ignorer cet e-mail.',
  },
  nl: {
    preview: 'Welkom op de mailinglijst van Streambox Records',
    subject: 'Welkom — Streambox Records',
    heading: 'Je bent ingeschreven',
    intro: 'Bedankt voor je inschrijving. Je hoort als eerste over nieuwe releases, open oproepen en nieuws van het label.',
    promise: 'Wat je kunt verwachten',
    p1: 'Aankondigingen van releases voor ze publiek zijn.',
    p2: 'Oproepen voor demo\'s wanneer ons A&R-venster opent.',
    p3: 'Geen spam — alleen nieuws dat telt.',
    outro: 'Als je je niet hebt ingeschreven, kun je deze e-mail negeren.',
  },
} as const

const pick = (lang?: string) => copy[(lang as Lang) in copy ? (lang as Lang) : 'en']

const Email = ({ lang }: Props) => {
  const t = pick(lang)
  return (
    <Html lang={lang || 'en'} dir="ltr">
      <Head />
      <Preview>{t.preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={brand}>STREAMBOX RECORDS</Text>
          <Heading style={h1}>{t.heading}</Heading>
          <Text style={text}>{t.intro}</Text>

          <Text style={stepsTitle}>{t.promise}</Text>
          <Text style={text}>• {t.p1}</Text>
          <Text style={text}>• {t.p2}</Text>
          <Text style={text}>• {t.p3}</Text>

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
  displayName: 'Newsletter welcome',
  previewData: { email: 'hello@example.com', lang: 'en' },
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
const stepsTitle = { fontSize: '17px', margin: '24px 0 10px', color: '#111111' }
const hr = { borderColor: '#eaeaea', margin: '28px 0 16px' }
const footer = { fontSize: '12px', color: '#888888', margin: '0 0 4px' }
