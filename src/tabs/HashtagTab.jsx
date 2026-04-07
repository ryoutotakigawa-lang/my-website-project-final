import { useState } from 'react'
import { HASHTAG_SETS, HASHTAG_LABELS } from '../utils/constants.js'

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

export default function HashtagTab({ customTags, setCustomTags }) {
  const [selTags,   setSelTags]   = useState([])
  const [openSec,   setOpenSec]   = useState(null)
  const [customTag, setCustomTag] = useState('')
  const [copied,    setCopied]    = useState(false)

  const toggleTag = (tag) => setSelTags((p) => p.includes(tag) ? p.filter((t) => t !== tag) : [...p, tag])

  const copyTags = () => {
    navigator.clipboard.writeText(selTags.join(' '))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const addCustom = () => {
    if (!customTag.trim()) return
    const t = customTag.startsWith('#') ? customTag.trim() : `#${customTag.trim()}`
    if (!customTags.includes(t)) setCustomTags((p) => [...p, t])
    setCustomTag('')
  }

  return (
    <div>
      <div style={{ marginBottom: 12, color: '#555', fontSize: 12 }}>タグをタップして選択 → コピー</div>

      {/* プリセットカテゴリ */}
      {Object.entries(HASHTAG_SETS).map(([key, tags]) => {
        const open = openSec === key
        return (
          <div key={key} style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, marginBottom: 8, overflow: 'hidden' }}>
            <button onClick={() => setOpenSec(open ? null : key)}
              style={{ width: '100%', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', cursor: 'pointer', color: '#fff', ...TAP }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#ff3d6e' }}>{HASHTAG_LABELS[key]}</span>
              <span style={{ color: '#444', fontSize: 16, display: 'inline-block', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▾</span>
            </button>
            {open && (
              <div style={{ padding: '0 14px 14px', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {tags.map((tag) => (
                  <button key={tag} onClick={() => toggleTag(tag)} style={{
                    background: selTags.includes(tag) ? 'linear-gradient(135deg,#ff3d6e,#ff6b42)' : 'rgba(255,255,255,0.05)',
                    border: selTags.includes(tag) ? 'none' : '1px solid rgba(255,255,255,0.08)',
                    color: selTags.includes(tag) ? '#fff' : '#888',
                    borderRadius: 20, padding: '7px 12px', cursor: 'pointer', fontSize: 12,
                    fontWeight: selTags.includes(tag) ? 700 : 400, minHeight: 36,
                  }}>{tag}</button>
                ))}
              </div>
            )}
          </div>
        )
      })}

      {/* カスタムタグ */}
      <div style={{ background: 'rgba(255,220,0,0.05)', border: '1px solid rgba(255,220,0,0.15)', borderRadius: 14, padding: 14, marginBottom: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#ffd93d', marginBottom: 10 }}>✏️ カスタムタグ（保存されます）</div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <input value={customTag} onChange={(e) => setCustomTag(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCustom()}
            placeholder="#あなたのタグ"
            style={{ flex: 1, ...INP, padding: '10px 12px', fontSize: 15 }} />
          <button onClick={addCustom}
            style={{ ...TAP, background: 'rgba(255,220,0,0.15)', border: '1px solid rgba(255,220,0,0.3)', color: '#ffd93d', borderRadius: 10, padding: '0 16px', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>追加</button>
        </div>
        {customTags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {customTags.map((tag) => (
              <button key={tag} onClick={() => toggleTag(tag)} style={{
                background: selTags.includes(tag) ? 'linear-gradient(135deg,#ffd93d,#ff9a3c)' : 'rgba(255,220,0,0.07)',
                border: selTags.includes(tag) ? 'none' : '1px solid rgba(255,220,0,0.18)',
                color: selTags.includes(tag) ? '#000' : '#ffd93d',
                borderRadius: 20, padding: '7px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 700, minHeight: 36,
              }}>{tag}</button>
            ))}
          </div>
        )}
      </div>

      {/* コピーエリア */}
      {selTags.length > 0 && (
        <div style={{ background: 'rgba(255,61,110,0.07)', border: '1px solid rgba(255,61,110,0.2)', borderRadius: 14, padding: 15 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 800 }}>✅ {selTags.length}個選択中</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setSelTags([])}
                style={{ ...TAP, background: 'rgba(255,255,255,0.06)', border: 'none', color: '#666', borderRadius: 8, padding: '0 12px', cursor: 'pointer', fontSize: 12 }}>クリア</button>
              <button onClick={copyTags}
                style={{ ...TAP, background: copied ? '#6bcb77' : 'linear-gradient(135deg,#ff3d6e,#ff6b42)', border: 'none', color: '#fff', borderRadius: 10, padding: '0 18px', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
                {copied ? '✓ コピー済' : 'コピー'}
              </button>
            </div>
          </div>
          <div style={{ color: '#bbb', fontSize: 13, lineHeight: 2.2, wordBreak: 'break-all' }}>{selTags.join(' ')}</div>
        </div>
      )}
    </div>
  )
}
