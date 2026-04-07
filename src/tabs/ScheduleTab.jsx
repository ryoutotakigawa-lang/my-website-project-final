import { useState } from 'react'
import { PLATFORMS, POST_TYPES, BEST_TIMES, DAYS } from '../utils/constants.js'
import { getWeekDates, fmt, dateKey, isToday } from '../utils/dateHelpers.js'
import { localizeCaption } from '../utils/geminiApi.js'

const TAP = { minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }
const INP = {
  background: 'rgba(255,255,255,0.07)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 12,
  padding: '12px 14px',
  color: '#fff',
  fontSize: 15,
  outline: 'none',
}

const pBtn = (active, color) => ({
  ...TAP,
  background: active ? `${color}25` : 'rgba(255,255,255,0.05)',
  border: `1px solid ${active ? color : 'rgba(255,255,255,0.1)'}`,
  color: active ? color : '#666',
  borderRadius: 10,
  padding: '9px 13px',
  cursor: 'pointer',
  fontSize: 12,
  fontWeight: 700,
})

export default function ScheduleTab({ posts, setPosts, region, geminiKey, releaseDate }) {
  const [weekOffset,  setWeekOffset]  = useState(0)
  const [showForm,    setShowForm]    = useState(null)
  const [form,        setForm]        = useState({ platform: 'instagram', type: 'mv', time: '18:00', note: '', enCaption: '' })
  const [localizing,  setLocalizing]  = useState(false)
  const [localResult, setLocalResult] = useState(null)
  const [localError,  setLocalError]  = useState('')

  const weekDates = getWeekDates(weekOffset)
  const today     = new Date()
  const platInfo  = (id) => PLATFORMS.find((p) => p.id === id)
  const typeInfo  = (id) => POST_TYPES.find((t) => t.id === id)
  const bestTimes = (pid) => (BEST_TIMES[region] ?? {})[pid] ?? []

  function openAddForm(dateStr) {
    setShowForm(dateStr)
    setForm({ platform: 'instagram', type: 'mv', time: bestTimes('instagram')[0] ?? '18:00', note: '', enCaption: '' })
    setLocalResult(null)
    setLocalError('')
  }

  function savePost() {
    if (!showForm) return
    setPosts((prev) => ({
      ...prev,
      [showForm]: [...(prev[showForm] ?? []), {
        ...form,
        enCaption: localResult?.translated ?? form.enCaption,
        id: Date.now(),
      }],
    }))
    setShowForm(null)
    setLocalResult(null)
  }

  function deletePost(dateStr, id) {
    if (!window.confirm('この投稿を削除しますか？')) return
    setPosts((prev) => ({ ...prev, [dateStr]: prev[dateStr].filter((x) => x.id !== id) }))
  }

  async function handleLocalize() {
    if (!form.note.trim()) return
    if (!geminiKey) {
      setLocalError('APIキーが設定されていません。画面上部の「🔑 APIキー設定」から入力してください。')
      return
    }
    setLocalizing(true)
    setLocalError('')
    try {
      const result = await localizeCaption(form.note, platInfo(form.platform)?.name ?? 'social media', geminiKey)
      setLocalResult(result)
    } catch (err) {
      setLocalError(err.message)
    } finally {
      setLocalizing(false)
    }
  }

  return (
    <>
      {/* 週ナビ */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <button onClick={() => setWeekOffset((w) => w - 1)}
          style={{ ...TAP, background: 'rgba(255,255,255,0.06)', border: 'none', color: '#ccc', borderRadius: 10, width: 44, fontSize: 22, cursor: 'pointer' }}>‹</button>
        <div style={{ fontSize: 14, fontWeight: 700, textAlign: 'center' }}>
          {fmt(weekDates[0])} 〜 {fmt(weekDates[6])}
          {weekOffset === 0 && <div style={{ fontSize: 11, color: '#ff3d6e', marginTop: 2 }}>今週</div>}
        </div>
        <button onClick={() => setWeekOffset((w) => w + 1)}
          style={{ ...TAP, background: 'rgba(255,255,255,0.06)', border: 'none', color: '#ccc', borderRadius: 10, width: 44, fontSize: 22, cursor: 'pointer' }}>›</button>
      </div>

      {/* カレンダーグリッド */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4, marginBottom: 8 }}>
        {weekDates.map((d, i) => {
          const key      = dateKey(d)
          const dayPosts = posts[key] ?? []
          const isRel    = releaseDate && dateKey(d) === releaseDate
          return (
            <div key={key} style={{
              background: isRel ? 'rgba(255,61,110,0.09)' : isToday(d) ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.02)',
              border: isRel ? '2px solid rgba(255,61,110,0.5)' : isToday(d) ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(255,255,255,0.04)',
              borderRadius: 12, padding: '6px 3px', minHeight: 110,
            }}>
              <div style={{ textAlign: 'center', marginBottom: 4 }}>
                <div style={{ fontSize: 9, color: i === 0 ? '#ff7777' : i === 6 ? '#4d96ff' : '#444' }}>{DAYS[i]}</div>
                <div style={{ fontSize: 15, fontWeight: isToday(d) ? 900 : 600, color: isRel ? '#ff3d6e' : isToday(d) ? '#fff' : '#777' }}>{d.getDate()}</div>
                {isRel && <div style={{ fontSize: 6, color: '#ff3d6e', fontWeight: 800 }}>🎵RELEASE</div>}
              </div>
              {dayPosts.map((post) => {
                const pl = platInfo(post.platform)
                const tp = typeInfo(post.type)
                return (
                  <div key={post.id} onClick={() => deletePost(key, post.id)} style={{
                    background: `${pl?.color}15`, borderLeft: `2px solid ${pl?.color}`,
                    borderRadius: 4, padding: '2px 3px', marginBottom: 2, cursor: 'pointer', fontSize: 8,
                  }}>
                    <div style={{ fontWeight: 800, color: pl?.color }}>{pl?.icon}{post.time}</div>
                    <div style={{ color: '#666' }}>{tp?.emoji}</div>
                    {post.enCaption && <div style={{ color: '#4d96ff', fontSize: 7 }}>🌎EN</div>}
                  </div>
                )
              })}
              <button onClick={() => openAddForm(key)}
                style={{ width: '100%', minHeight: 28, background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.08)', color: '#333', borderRadius: 4, cursor: 'pointer', fontSize: 14, marginTop: 2 }}>+</button>
            </div>
          )
        })}
      </div>
      <p style={{ textAlign: 'center', color: '#2a2a3a', fontSize: 10, marginBottom: 8 }}>タップで削除 / ＋で追加</p>

      {/* 投稿追加モーダル */}
      {showForm && (
        <div
          onClick={() => { setShowForm(null); setLocalResult(null); setLocalError('') }}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: '#13131f', borderRadius: '24px 24px 0 0', padding: '22px 20px', width: '100%', maxWidth: 480, borderTop: '1px solid rgba(255,255,255,0.1)', maxHeight: '90vh', overflowY: 'auto', paddingBottom: 'calc(22px + env(safe-area-inset-bottom,0px))' }}
          >
            <div style={{ width: 40, height: 4, background: 'rgba(255,255,255,0.2)', borderRadius: 2, margin: '0 auto 18px' }} />
            <div style={{ fontSize: 16, fontWeight: 900, marginBottom: 18 }}>📅 {showForm} に投稿追加</div>

            {/* Platform */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: '#555', marginBottom: 8, letterSpacing: 1 }}>PLATFORM</div>
              <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                {PLATFORMS.map((p) => (
                  <button key={p.id}
                    onClick={() => { setForm((f) => ({ ...f, platform: p.id, time: bestTimes(p.id)[0] ?? '18:00' })); setLocalResult(null) }}
                    style={pBtn(form.platform === p.id, p.color)}>{p.icon} {p.name}</button>
                ))}
              </div>
            </div>

            {/* Content Type */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: '#555', marginBottom: 8, letterSpacing: 1 }}>CONTENT TYPE</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {POST_TYPES.map((t) => (
                  <button key={t.id} onClick={() => setForm((f) => ({ ...f, type: t.id }))} style={pBtn(form.type === t.id, t.color)}>
                    {t.emoji} {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Time */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: '#555', letterSpacing: 1 }}>TIME</div>
                <div style={{ fontSize: 10, color: '#555' }}>{region === 'jp' ? '🇯🇵 日本向け推奨' : '🌎 英語圏推奨'}</div>
              </div>
              <input type="time" value={form.time} onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                style={{ ...INP, width: '100%', boxSizing: 'border-box', fontSize: 18 }} />
              <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {bestTimes(form.platform).map((t, i) => (
                  <button key={t} onClick={() => setForm((f) => ({ ...f, time: t }))}
                    style={{ ...TAP, background: form.time === t ? 'rgba(255,61,110,0.2)' : 'rgba(255,61,110,0.08)', border: `1px solid ${form.time === t ? 'rgba(255,61,110,0.6)' : 'rgba(255,61,110,0.2)'}`, color: '#ff3d6e', borderRadius: 8, padding: '0 12px', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
                    {['🥇', '🥈', '🥉'][i]} {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Caption + AI */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: '#555', letterSpacing: 1 }}>キャプション</div>
                {region === 'en' && (
                  <button onClick={handleLocalize} disabled={localizing || !form.note.trim()}
                    style={{ ...TAP, background: localizing ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg,#4d96ff,#c77dff)', border: 'none', color: localizing ? '#555' : '#fff', borderRadius: 8, padding: '0 12px', cursor: localizing ? 'default' : 'pointer', fontSize: 11, fontWeight: 800 }}>
                    {localizing ? '🔄 翻訳中...' : '🌎 Gemini AI最適化'}
                  </button>
                )}
              </div>
              <textarea value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                placeholder={region === 'en' ? '日本語で入力 → Gemini AIが英語圏向けに最適化します' : 'キャプション・メモ（任意）'}
                rows={3} style={{ width: '100%', boxSizing: 'border-box', ...INP, resize: 'none', lineHeight: 1.6, fontSize: 14 }} />
              {localError && (
                <div style={{ fontSize: 12, color: '#ff6b6b', marginTop: 8, background: 'rgba(255,61,110,0.08)', borderRadius: 8, padding: '9px 12px', lineHeight: 1.6 }}>
                  ⚠️ {localError}
                </div>
              )}
            </div>

            {/* AI Result */}
            {localResult && (
              <div style={{ background: 'rgba(77,150,255,0.09)', border: '1px solid rgba(77,150,255,0.28)', borderRadius: 14, padding: 16, marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#4d96ff', marginBottom: 10 }}>🌎 Gemini AI — 英語圏向け最適化結果</div>
                <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: '10px 12px', marginBottom: 10, fontSize: 14, color: '#e8e8f0', lineHeight: 1.7 }}>{localResult.translated}</div>
                {localResult.hashtags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                    {localResult.hashtags.map((h) => (
                      <span key={h} style={{ background: 'rgba(77,150,255,0.18)', color: '#4d96ff', borderRadius: 12, padding: '4px 10px', fontSize: 12, fontWeight: 700 }}>{h}</span>
                    ))}
                  </div>
                )}
                {localResult.tip && (
                  <div style={{ fontSize: 12, color: '#888', background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '8px 10px' }}>💡 {localResult.tip}</div>
                )}
                <button onClick={() => setForm((f) => ({ ...f, enCaption: localResult.translated }))}
                  style={{ marginTop: 12, width: '100%', ...TAP, background: 'linear-gradient(135deg,#4d96ff,#6bcb77)', border: 'none', color: '#fff', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 800 }}>
                  ✅ この英語版を投稿に設定
                </button>
              </div>
            )}

            {form.enCaption && !localResult && (
              <div style={{ background: 'rgba(77,150,255,0.07)', border: '1px solid rgba(77,150,255,0.22)', borderRadius: 10, padding: '10px 12px', marginBottom: 14, fontSize: 13, color: '#4d96ff' }}>
                🌎 英語版キャプション設定済み
              </div>
            )}

            <button onClick={savePost}
              style={{ width: '100%', height: 52, background: 'linear-gradient(135deg,#ff3d6e,#ff6b42)', border: 'none', color: '#fff', borderRadius: 14, cursor: 'pointer', fontSize: 16, fontWeight: 900 }}>
              追加する
            </button>
          </div>
        </div>
      )}
    </>
  )
}
