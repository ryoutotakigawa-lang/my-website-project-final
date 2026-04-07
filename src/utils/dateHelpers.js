/**
 * 日付ユーティリティ
 */

export const fmt     = (d) => `${d.getMonth() + 1}/${d.getDate()}`
export const dateKey = (d) => d.toISOString().split('T')[0]
export const isToday = (d) => dateKey(d) === dateKey(new Date())

export function getWeekDates(offset = 0) {
  const now = new Date()
  const mon = new Date(now)
  mon.setDate(now.getDate() - now.getDay() + 1 + offset * 7)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(mon)
    d.setDate(mon.getDate() + i)
    return d
  })
}
