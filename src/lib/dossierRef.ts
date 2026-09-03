import type { ClientInfo } from '../types'

function sanitizeInitials(value: string): string {
  const cleaned = value
    .trim()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase()
  return cleaned.slice(0, 3) || 'XXX'
}

export function buildDossierRef(client: ClientInfo): string {
  const initials = `${sanitizeInitials(client.lastName)}${sanitizeInitials(client.firstName).slice(0, 1)}`
  const date = client.visitDate ? client.visitDate.replace(/-/g, '') : '00000000'
  return `SPI-${initials}-${date}`
}
