function brusselsOffsetMin(date: Date) {
  const offset = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Brussels', timeZoneName: 'shortOffset' })
    .formatToParts(date).find((part) => part.type === 'timeZoneName')?.value || 'GMT+1'
  const match = offset.match(/GMT([+-])(\d+)(?::(\d+))?/)
  return match ? (match[1] === '-' ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3] || 0)) : 60
}

/** Calendar-based target only: the Sheet week, not this date, closes voting. */
export function votingTarget(openedIso: string | null): string {
  const opened = openedIso ? new Date(openedIso) : new Date()
  const local = new Date(opened.getTime() + brusselsOffsetMin(opened) * 60000)
  const sunday = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(),
    local.getUTCDate() + ((7 - local.getUTCDay()) % 7) + 7, 23, 59, 59))
  return new Date(sunday.getTime() - brusselsOffsetMin(sunday) * 60000).toISOString()
}

export function isSelectionOpen(displayedWeek: string, sheetWeek: string): boolean {
  return !!sheetWeek && displayedWeek === sheetWeek
}

export function votingDateLabel(iso: string | null | undefined): string {
  if (!iso) return ''
  const parts = new Intl.DateTimeFormat('fr-BE', { timeZone: 'Europe/Brussels', weekday: 'long', day: 'numeric', month: 'long' }).formatToParts(new Date(iso))
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value || ''
  return `${part('weekday')} ${part('day') === '1' ? '1er' : part('day')} ${part('month')} 23:59`
}