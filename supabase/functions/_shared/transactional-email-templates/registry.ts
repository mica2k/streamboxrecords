import type { ComponentType } from 'npm:react@18.3.1'
import { template as demoConfirmation } from './demo-confirmation.tsx'
import { template as demoNotification } from './demo-notification.tsx'
import { template as newsletterWelcome } from './newsletter-welcome.tsx'
import { template as contactMessage } from './contact-message.tsx'
import { template as voteNotification } from './vote-notification.tsx'
import { template as adminLoginLink } from './admin-login-link.tsx'
import { template as recoveryCode } from './recovery-code.tsx'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: any) => string)
  displayName?: string
  previewData?: Record<string, any>
  to?: string
}

export const TEMPLATES: Record<string, TemplateEntry> = {
  'demo-confirmation': demoConfirmation,
  'demo-notification': demoNotification,
  'newsletter-welcome': newsletterWelcome,
  'contact-message': contactMessage,
  'vote-notification': voteNotification,
  'admin-login-link': adminLoginLink,
  'recovery-code': recoveryCode,
}