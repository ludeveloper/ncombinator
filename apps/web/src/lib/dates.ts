import { format, formatDistanceToNow, parseISO } from 'date-fns'
import { tr } from 'date-fns/locale'

export function formatDate(dateString: string | null | undefined) {
  if (!dateString) return ''
  return format(parseISO(dateString), 'd MMMM yyyy', { locale: tr })
}

export function formatTimeAgo(dateString: string | null | undefined) {
  if (!dateString) return ''
  return formatDistanceToNow(parseISO(dateString), { addSuffix: true, locale: tr })
}
