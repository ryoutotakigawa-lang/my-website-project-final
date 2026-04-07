import { PLATFORMS, COUNTDOWN_PLAN } from '../utils/constants.js'
import { fmt, dateKey } from '../utils/dateHelpers.js'

export default function CountdownTab({ posts, releaseDate }) {
  const today = new Date()

  function getCDDate(offset) {
    if (!releaseDate) return null
    const d = new Date(releaseDate)
    d.setDate(d.getDate() + offset)
    return d
  }

  const platInfo = (id) => PLATFORMS.find((p) => p.id === id)

  if (!releaseDate) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', color: '#444' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>⏳</div>
        <div style={{ fontSize: 14, color: '#555' }}>リリース日を設定してください</div>
      </div>
    )
  }

  return (
    <div>
      {COUNTDOWN_PLAN.map((step, i) => {
        const sd   = getCDDate(step.day)
        const sk   = sd ? dateKey(sd) : null
        const sp   = sk ? (posts[sk] ?? []) : []
        const past = sd && sd < today && step.day !== 0

        return (
          <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8, opacity: past ? 0.4 : 1 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 28, flexShrink: 0 }}>
              <div style={{
                width: 26, height: 26, borderRadius: '50%',
                background: `${step.color}20`,
                border: `2px solid ${past ? 'rgba(255,255,255,0.1)' : step.color}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 10, fontWeight: 900, color: past ? '#444' : step.color,
                boxShadow: past ? 'none' : `0 0 8px ${step.color}44`,
              }}>
                {past ? '✓' : i + 1}
              </div>
              {i < COUNTDOWN_PLAN.length - 1 && (
                <div style={{ width: 1, flex: 1, background: 'rgba(255,255,255,0.05)', margin: '3px 0' }} />
              )}
            </div>

            <div style={{ flex: 1, background: `${step.color}08`, border: `1px solid ${step.color}28`, borderRadius: 13, padding: '11px 13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: step.color }}>{step.phase}</div>
                {sd && <div style={{ fontSize: 10, color: '#444' }}>{fmt(sd)}</div>}
              </div>
              {step.tasks.map((t, j) => (
                <div key={j} style={{ display: 'flex', gap: 5, fontSize: 12, color: '#aaa', marginBottom: 2 }}>
                  <span style={{ color: step.color, flexShrink: 0 }}>▸</span><span>{t}</span>
                </div>
              ))}
              {sp.length > 0 && (
                <div style={{ marginTop: 7, paddingTop: 7, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: 10, color: '#444', marginBottom: 3 }}>📌 {sp.length}件の予定</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                    {sp.map((p) => {
                      const pl = platInfo(p.platform)
                      return (
                        <span key={p.id} style={{ background: `${pl?.color}20`, color: pl?.color, fontSize: 10, borderRadius: 4, padding: '2px 6px' }}>
                          {pl?.icon}{p.time}{p.enCaption ? ' 🌎' : ''}
                        </span>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
