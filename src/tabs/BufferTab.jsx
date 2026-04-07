import { useState } from 'react'
import { PLATFORMS, POST_TYPES, BUFFER_MAX } from '../utils/constants.js'
import BufferSlotMeter from '../components/BufferSlotMeter.jsx'

const TAP = { minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }

export default function BufferTab({ posts, bufferCounts, setBufferCounts }) {
  const [subTab, setSubTab] = useState('slots')

  const platInfo = (id) => PLATFORMS.find((p) => p.id === id)
  const typeInfo = (id) => POST_TYPES.find((t) => t.id === id)

  function bufferExport(pid) {
    const cur = bufferCounts[pid] ?? 0
    if (cur >= BUFFER_MAX) return

    const allForPlat = Object.entries(posts)
      .flatMap(([d, ps]) => ps.map((p) => ({ ...p, date: d })))
      .filter((p) => p.platform === pid)
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))

    const cap = allForPlat[0]?.enCaption || allForPlat[0]?.note || `${platInfo(pid)?.name} 投稿`
    navigator.clipboard.writeText(cap)
    setBufferCounts((prev) => ({ ...prev, [pid]: Math.min(BUFFER_MAX, (prev[pid] ?? 0) + 1) }))
  }

  function bufferReset(pid) {
    if (!window.confirm(`${platInfo(pid)?.name} のBufferカウントをリセットしますか？\n（実際の投稿が発信済みの場合のみ行ってください）`)) return
    setBufferCounts((prev) => ({ ...prev, [pid]: 0 }))
  }

  const allExportPosts = Object.entries(posts)
    .flatMap(([d, ps]) => ps.map((p) => ({ ...p, date: d })))
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))

  return (
    <div>
      {/* サブタブ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginBottom: 14, background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 4 }}>
        {[{ id: 'slots', label: '📊 枠数管理' }, { id: 'setup', label: '⚙️ 設定ガイド' }].map((t) => (
          <button key={t.id} onClick={() => setSubTab(t.id)}
            style={{ ...TAP, border: 'none', borderRadius: 9, cursor: 'pointer', fontSize: 13, fontWeight: 700, background: subTab === t.id ? 'linear-gradient(135deg,#ff3d6e,#ff6b42)' : 'transparent', color: subTab === t.id ? '#fff' : '#555' }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── 枠数管理 ─────────────────────────────────────── */}
      {subTab === 'slots' && (
        <div>
          <div style={{ background: 'rgba(77,150,255,0.07)', border: '1px solid rgba(77,150,255,0.2)', borderRadius: 13, padding: '11px 13px', marginBottom: 14, fontSize: 12, color: '#7bb8ff', lineHeight: 1.6 }}>
            ℹ️ Bufferの<strong>無料プランはSNSアカウントごとに最大10件</strong>まで予約投稿できます。投稿が発信されると枠が空き再利用できます。
          </div>

          {PLATFORMS.map((p) => (
            <BufferSlotMeter
              key={p.id}
              platform={p}
              count={bufferCounts[p.id] ?? 0}
              onExport={() => bufferExport(p.id)}
              onReset={() => bufferReset(p.id)}
            />
          ))}

          {/* 全件コピー */}
          <div style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: 14, marginTop: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 6 }}>📋 全投稿エクスポート</div>
            <div style={{ fontSize: 12, color: '#555', marginBottom: 10 }}>登録済みの全投稿を一括コピーします。</div>
            <button
              onClick={() => {
                const text = allExportPosts
                  .map((p) => { const pl = platInfo(p.platform); const tp = typeInfo(p.type); const cap = p.enCaption || p.note || `${tp?.label} ${tp?.emoji}`; return `【${p.date} ${p.time}】${pl?.name}\n${cap}\n` })
                  .join('\n')
                navigator.clipboard.writeText(text || '投稿データなし')
              }}
              style={{ width: '100%', ...TAP, background: 'linear-gradient(135deg,#ff3d6e,#ff6b42)', border: 'none', color: '#fff', borderRadius: 12, cursor: 'pointer', fontSize: 14, fontWeight: 800 }}>
              全件コピー
            </button>
          </div>
        </div>
      )}

      {/* ── 設定ガイド ───────────────────────────────────── */}
      {subTab === 'setup' && (
        <div>
          {[
            { n: 1, ic: '📧', title: 'Bufferアカウント作成',   desc: 'buffer.com でFreeプランに登録（完全無料）。メール認証を完了してください。',                                                     col: '#6bcb77' },
            { n: 2, ic: '🔗', title: 'SNSチャンネルを接続',    desc: 'Dashboard → 「+ チャンネル追加」から IG・TikTok・X・Threads・FB 等を接続。無料プランで最大3チャンネル。',                       col: '#4d96ff' },
            { n: 3, ic: '📱', title: 'Buffer公式アプリを導入', desc: 'iPhoneにBuffer公式アプリをインストール → プッシュ通知をオン。投稿完了・エラーをリアルタイムで検知できます。',                      col: '#ffd93d' },
            { n: 4, ic: '📤', title: 'このアプリからコピー',   desc: '「枠数管理」タブの「Bufferへコピー」で投稿文をクリップボードにコピーします。',                                                     col: '#ff9a3c' },
            { n: 5, ic: '🚀', title: 'Bufferで予約設定',      desc: 'Buffer → 「Create Post」→ 貼り付け → 日時設定 → 「Schedule」で完了！',                                                           col: '#ff3d6e' },
            { n: 6, ic: '↩️', title: '発信完了後にリセット',  desc: '投稿がBufferから発信されたら、各SNSの「↩️ リセット」ボタンで枠を回収します。',                                                     col: '#c77dff' },
          ].map((s) => (
            <div key={s.n} style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${s.col}22`, border: `2px solid ${s.col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, flexShrink: 0, marginTop: 10 }}>{s.ic}</div>
              <div style={{ flex: 1, background: `${s.col}08`, border: `1px solid ${s.col}28`, borderRadius: 14, padding: '12px 14px' }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: s.col, marginBottom: 4 }}>STEP {s.n}: {s.title}</div>
                <div style={{ fontSize: 12, color: '#bbb', lineHeight: 1.7 }}>{s.desc}</div>
              </div>
            </div>
          ))}

          <div style={{ background: 'rgba(107,203,119,0.07)', border: '1px solid rgba(107,203,119,0.22)', borderRadius: 14, padding: '13px 15px', marginTop: 8 }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: '#6bcb77', marginBottom: 8 }}>✅ Buffer無料プラン概要</div>
            {[
              ['接続SNS数',  '最大3チャンネル（IG・TikTok・X・Threads・FB等から選択）'],
              ['Threads',    'Bufferが正式対応済み（無料枠で利用可能）'],
              ['Facebook',   'Bufferでページ投稿の予約に対応'],
              ['予約投稿数', '各アカウント最大10件（発信後に枠が空く）'],
              ['料金',       '完全0円'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', gap: 10, fontSize: 12, marginBottom: 5 }}>
                <span style={{ color: '#6bcb77', width: 100, flexShrink: 0 }}>{k}</span>
                <span style={{ color: '#bbb' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
