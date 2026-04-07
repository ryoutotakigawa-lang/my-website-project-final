import { useState } from 'react'
import { PLATFORMS } from '../utils/constants.js'

const TAP = { minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }
const INP = {
  background: 'rgba(255,255,255,0.07)',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: 12,
  padding: '12px 14px',
  color: '#fff',
  fontSize: 16,
  outline: 'none',
  WebkitAppearance: 'none',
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

export default function MemoTab({ memos, setMemos }) {
  const [showForm, setShowForm] = useState(false)
  const [memoForm, setMemoForm] = useState({
    platform: 'instagram', date: '', likes: '', comments: '', shares: '', views: '', follows: '', note: '',
  })

  const platInfo = (id) => PLATFORMS.find((p) => p.id === id)

  function saveMemo() {
    setMemos((p) => [...p, { ...memoForm, id: Date.now() }])
    setMemoForm({ platform: 'instagram', date: '', likes: '', comments: '', shares: '', views: '', follows: '', note: '' })
    setShowForm(false)
  }

  function deleteMemo(id) {
    setMemos((p) => p.filter((m) => m.id !== id))
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ color: '#555', fontSize: 12 }}>投稿後の反応を記録・分析</div>
        <button onClick={() => setShowForm(true)}
          style={{ ...TAP, background: 'linear-gradient(135deg,#4d96ff,#6bcb77)', border: 'none', color: '#fff', borderRadius: 12, padding: '0 16px', cursor: 'pointer', fontSize: 13, fontWeight: 800 }}>
          + 記録追加
        </button>
      </div>

      {memos.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: '#333' }}>
          <div style={{ fontSize: 52, marginBottom: 12 }}>📊</div>
          <div style={{ fontSize: 14, color: '#555' }}>まだ記録がありません</div>
          <div style={{ fontSize: 12, color: '#333', marginTop: 6 }}>記録はこの端末に自動保存されます</div>
        </div>
      ) : (
        <div>
          {/* サマリー */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
            {PLATFORMS.map((p) => {
              const pm = memos.filter((m) => m.platform === p.id)
              if (!pm.length) return null
              const avgL = Math.round(pm.reduce((a, m) => a + (parseInt(m.likes) || 0), 0) / pm.length)
              const avgV = Math.round(pm.reduce((a, m) => a + (parseInt(m.views) || 0), 0) / pm.length)
              return (
                <div key={p.id} style={{ background: `${p.color}09`, border: `1px solid ${p.color}28`, borderRadius: 13, padding: '12px 14px' }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: p.color, marginBottom: 6 }}>
                    {p.icon} {p.name} <span style={{ fontSize: 10, color: '#444', fontWeight: 400 }}>({pm.length}件)</span>
                  </div>
                  <div style={{ display: 'flex', gap: 14 }}>
                    <div><div style={{ fontSize: 9, color: '#444' }}>平均❤️</div><div style={{ fontSize: 18, fontWeight: 900 }}>{avgL.toLocaleString()}</div></div>
                    {avgV > 0 && <div><div style={{ fontSize: 9, color: '#444' }}>平均👁️</div><div style={{ fontSize: 18, fontWeight: 900 }}>{avgV.toLocaleString()}</div></div>}
                  </div>
                </div>
              )
            })}
          </div>

          {/* 一覧 */}
          {[...memos].reverse().map((memo) => {
            const pl = platInfo(memo.platform)
            const ms = [['likes', '❤️'], ['comments', '💬'], ['shares', '🔁'], ['views', '👁️'], ['follows', '➕']].filter(([k]) => memo[k])
            return (
              <div key={memo.id} style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: '13px 14px', marginBottom: 9 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: 18 }}>{pl?.icon}</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: pl?.color }}>{pl?.name}</div>
                      {memo.date && <div style={{ fontSize: 10, color: '#444' }}>{memo.date}</div>}
                    </div>
                  </div>
                  <button onClick={() => deleteMemo(memo.id)}
                    style={{ ...TAP, background: 'none', border: 'none', color: '#333', cursor: 'pointer', fontSize: 18, width: 36, height: 36 }}>✕</button>
                </div>
                {ms.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: memo.note ? 9 : 0 }}>
                    {ms.map(([k, icon]) => (
                      <div key={k} style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: '6px 11px', textAlign: 'center' }}>
                        <div style={{ fontSize: 12 }}>{icon}</div>
                        <div style={{ fontSize: 15, fontWeight: 800 }}>{parseInt(memo[k]).toLocaleString()}</div>
                      </div>
                    ))}
                  </div>
                )}
                {memo.note && <div style={{ fontSize: 12, color: '#777', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 8 }}>📝 {memo.note}</div>}
              </div>
            )
          })}
        </div>
      )}

      {/* ── 記録追加モーダル ─────────────────────────────── */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }}
          onClick={() => setShowForm(false)}>
          <div style={{ background: '#0f0f18', borderRadius: '24px 24px 0 0', padding: '20px 16px', width: '100%', maxWidth: 480, borderTop: '1px solid rgba(255,255,255,0.1)', maxHeight: '90vh', overflowY: 'auto', paddingBottom: 'calc(20px + env(safe-area-inset-bottom,0px))' }}
            onClick={(e) => e.stopPropagation()}>
            <div style={{ width: 36, height: 4, background: 'rgba(255,255,255,0.2)', borderRadius: 2, margin: '0 auto 16px' }} />
            <div style={{ fontSize: 15, fontWeight: 900, marginBottom: 16 }}>📊 エンゲージメント記録</div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: '#444', marginBottom: 8, letterSpacing: 1 }}>PLATFORM</div>
              <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
                {PLATFORMS.map((p) => (
                  <button key={p.id} onClick={() => setMemoForm((f) => ({ ...f, platform: p.id }))} style={pBtn(memoForm.platform === p.id, p.color)}>
                    {p.icon} {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: '#444', marginBottom: 8, letterSpacing: 1 }}>DATE</div>
              <input type="date" value={memoForm.date} onChange={(e) => setMemoForm((f) => ({ ...f, date: e.target.value }))}
                style={{ ...INP, width: '100%', boxSizing: 'border-box' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              {[['likes', '❤️ いいね'], ['comments', '💬 コメント'], ['shares', '🔁 シェア'], ['views', '👁️ 再生数'], ['follows', '➕ フォロー増']].map(([k, label]) => (
                <div key={k}>
                  <div style={{ fontSize: 11, color: '#444', marginBottom: 5 }}>{label}</div>
                  <input type="number" inputMode="numeric" value={memoForm[k]}
                    onChange={(e) => setMemoForm((f) => ({ ...f, [k]: e.target.value }))}
                    placeholder="0" style={{ width: '100%', boxSizing: 'border-box', ...INP, fontSize: 18 }} />
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 11, color: '#444', marginBottom: 8, letterSpacing: 1 }}>INSIGHT MEMO</div>
              <textarea value={memoForm.note} onChange={(e) => setMemoForm((f) => ({ ...f, note: e.target.value }))}
                placeholder="気づいたこと、伸びた理由、改善点..." rows={3}
                style={{ width: '100%', boxSizing: 'border-box', ...INP, resize: 'none', lineHeight: 1.6, fontSize: 15 }} />
            </div>

            <button onClick={saveMemo}
              style={{ width: '100%', ...TAP, background: 'linear-gradient(135deg,#4d96ff,#6bcb77)', border: 'none', color: '#fff', borderRadius: 14, cursor: 'pointer', fontSize: 16, fontWeight: 900 }}>
              記録する
            </button>
          </div>
        </div>
      )}
    </>
  )
}
