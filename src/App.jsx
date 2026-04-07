/**
 * SNSマーケスケジューラー — コる九音楽祭
 * v3.1 PC + iPhone 完全対応版
 *
 * アーキテクチャ:
 *   src/utils/geminiApi.js   … Gemini API 唯一の呼び出し口 (v1 / gemini-2.0-flash)
 *   src/utils/storage.js     … localStorage ラッパー
 *   src/utils/constants.js   … 全定数
 *   src/utils/dateHelpers.js … 日付ユーティリティ
 *   src/tabs/ScheduleTab.jsx … 投稿スケジュール管理
 *   src/tabs/CountdownTab.jsx… カウントダウン計画
 *   src/tabs/HashtagTab.jsx  … ハッシュタグ管理
 *   src/tabs/MemoTab.jsx     … エンゲージメント分析メモ
 *   src/tabs/BufferTab.jsx   … Buffer連携・枠数管理
 *   src/components/BufferSlotMeter.jsx … 枠数メーターUI
 */

import { useState, useEffect } from 'react'
import { STORAGE_KEYS, lsGet, lsSet } from './utils/storage.js'
import { PLATFORMS, BUFFER_WARN, BUFFER_MAX, INIT_BUFFER_COUNTS } from './utils/constants.js'

import ScheduleTab  from './tabs/ScheduleTab.jsx'
import CountdownTab from './tabs/CountdownTab.jsx'
import HashtagTab   from './tabs/HashtagTab.jsx'
import MemoTab      from './tabs/MemoTab.jsx'
import BufferTab    from './tabs/BufferTab.jsx'

// iPhone セーフエリア
const SA = {
  top:    'env(safe-area-inset-top, 0px)',
  bottom: 'env(safe-area-inset-bottom, 0px)',
}

// PC/スマホ共通: コンテナ最大幅
const MAX_W = 480

// ── グローバルCSS注入（ホバー・スクロールバー・選択色）──────
const GLOBAL_CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { height: 100%; }
  body {
    height: 100%;
    background: #090910;
    color: #e8e8f0;
    font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'Segoe UI', sans-serif;
    -webkit-font-smoothing: antialiased;
    overscroll-behavior: none;
  }
  #root { height: 100%; }
  /* PCスクロールバーをダーク化 */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #090910; }
  ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 3px; }
  /* テキスト選択色 */
  ::selection { background: rgba(255,61,110,0.35); color: #fff; }
  /* ボタンホバー全体 */
  button { transition: opacity 0.15s, transform 0.1s; }
  button:hover:not(:disabled) { opacity: 0.85; }
  button:active:not(:disabled) { transform: scale(0.97); }
  /* inputフォーカス */
  input:focus, textarea:focus { border-color: rgba(255,61,110,0.6) !important; box-shadow: 0 0 0 3px rgba(255,61,110,0.15); }
  /* カレンダーのdateインプット */
  input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.8); cursor: pointer; }
  /* 時間inputアイコン */
  input[type="time"]::-webkit-calendar-picker-indicator { filter: invert(0.8); cursor: pointer; }
`

function GlobalStyle() {
  useEffect(() => {
    const el = document.createElement('style')
    el.textContent = GLOBAL_CSS
    document.head.appendChild(el)
    return () => el.remove()
  }, [])
  return null
}

// ── APIキー設定モーダル ────────────────────────────────────
function ApiKeyModal({ geminiKey, onSave, onClose }) {
  const [input, setInput] = useState(geminiKey)

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
        zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
        backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#13131f', borderRadius: 22, padding: 28,
          width: '100%', maxWidth: 420,
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 24px 80px rgba(0,0,0,0.7)',
        }}
      >
        <div style={{ fontSize: 20, fontWeight: 900, marginBottom: 6 }}>🔑 Gemini APIキー設定</div>
        <div style={{ fontSize: 13, color: '#666', marginBottom: 20, lineHeight: 1.7 }}>
          日本語 → 英語圏向け自動最適化（AIローカライズ）で使用します。<br />
          キーはこの端末のブラウザにのみ保存されます。
        </div>

        <div style={{ background: 'rgba(255,220,0,0.07)', border: '1px solid rgba(255,220,0,0.2)', borderRadius: 12, padding: '14px 16px', marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: '#ffd93d', marginBottom: 10 }}>📋 無料取得手順</div>
          {[
            '① aistudio.google.com にアクセス',
            '② Googleアカウントでログイン',
            '③「Get API key」→「Create API key」をクリック',
            '④ 生成されたキーをコピーして下に貼り付け',
          ].map((s, i) => (
            <div key={i} style={{ color: '#bbb', marginBottom: 5, fontSize: 13 }}>{s}</div>
          ))}
          <div style={{ marginTop: 10, padding: '7px 12px', background: 'rgba(107,203,119,0.1)', borderRadius: 8, fontSize: 12, color: '#6bcb77' }}>
            ✅ 無料枠で月150万トークン使用可能。音楽プロモーションには十分です。
          </div>
        </div>

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && input.trim() && onSave(input.trim())}
          placeholder="AIzaSy..."
          autoFocus
          style={{
            width: '100%', boxSizing: 'border-box',
            background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 12, padding: '13px 16px', color: '#fff', fontSize: 15, outline: 'none',
            marginBottom: 16, letterSpacing: 0.5,
          }}
        />

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={onClose}
            style={{ flex: 1, height: 48, background: 'rgba(255,255,255,0.06)', border: 'none', color: '#777', borderRadius: 12, cursor: 'pointer', fontSize: 14, fontWeight: 700 }}
          >
            キャンセル
          </button>
          <button
            onClick={() => input.trim() && onSave(input.trim())}
            disabled={!input.trim()}
            style={{
              flex: 2, height: 48,
              background: input.trim() ? 'linear-gradient(135deg,#4d96ff,#6bcb77)' : 'rgba(255,255,255,0.05)',
              border: 'none', color: input.trim() ? '#fff' : '#444',
              borderRadius: 12, cursor: input.trim() ? 'pointer' : 'default',
              fontSize: 15, fontWeight: 900,
            }}
          >
            保存する
          </button>
        </div>

        {geminiKey && (
          <div style={{ marginTop: 14, textAlign: 'center', fontSize: 12, color: '#6bcb77' }}>
            ✓ 現在APIキーが設定されています
          </div>
        )}
      </div>
    </div>
  )
}

// ── メイン App ────────────────────────────────────────────
export default function App() {

  const [tab,          setTab]          = useState('schedule')
  const [region,       setRegion]       = useState(() => lsGet(STORAGE_KEYS.region, 'jp'))
  const [posts,        setPosts]        = useState(() => lsGet(STORAGE_KEYS.posts, {}))
  const [memos,        setMemos]        = useState(() => lsGet(STORAGE_KEYS.memos, []))
  const [customTags,   setCustomTags]   = useState(() => lsGet(STORAGE_KEYS.customTags, []))
  const [releaseDate,  setReleaseDate]  = useState(() => lsGet(STORAGE_KEYS.releaseDate, ''))
  const [countdown,    setCountdown]    = useState(null)
  const [geminiKey,    setGeminiKey]    = useState(() => lsGet(STORAGE_KEYS.geminiKey, ''))
  const [showApiModal, setShowApiModal] = useState(false)
  const [bufferCounts, setBufferCounts] = useState(() => lsGet(STORAGE_KEYS.bufferCounts, INIT_BUFFER_COUNTS))

  // localStorage 自動保存
  useEffect(() => { lsSet(STORAGE_KEYS.posts,        posts)        }, [posts])
  useEffect(() => { lsSet(STORAGE_KEYS.memos,        memos)        }, [memos])
  useEffect(() => { lsSet(STORAGE_KEYS.customTags,   customTags)   }, [customTags])
  useEffect(() => { lsSet(STORAGE_KEYS.releaseDate,  releaseDate)  }, [releaseDate])
  useEffect(() => { lsSet(STORAGE_KEYS.region,       region)       }, [region])
  useEffect(() => { lsSet(STORAGE_KEYS.bufferCounts, bufferCounts) }, [bufferCounts])

  // カウントダウン
  useEffect(() => {
    if (!releaseDate) return setCountdown(null)
    setCountdown(Math.ceil((new Date(releaseDate) - new Date()) / 86400000))
  }, [releaseDate])

  function handleSaveGeminiKey(key) {
    setGeminiKey(key)
    lsSet(STORAGE_KEYS.geminiKey, key)
    setShowApiModal(false)
  }

  const totalWarn  = PLATFORMS.filter((p) => (bufferCounts[p.id] ?? 0) >= BUFFER_WARN).length
  const totalFull  = PLATFORMS.filter((p) => (bufferCounts[p.id] ?? 0) >= BUFFER_MAX).length
  const platCounts = PLATFORMS.map((p) => ({
    ...p,
    count: Object.values(posts).flat().filter((x) => x.platform === p.id).length,
  }))

  // タブ定義
  const TABS = [
    { id: 'schedule',  icon: '📅', label: '予定'   },
    { id: 'countdown', icon: '⏳', label: '計画'   },
    { id: 'hashtag',   icon: '#',  label: 'タグ'   },
    { id: 'memo',      icon: '📊', label: '分析'   },
    { id: 'buffer',    icon: '🚀', label: 'Buffer' },
  ]

  return (
    <>
      <GlobalStyle />

      {/* 最外ラッパー: PCでは中央寄せ */}
      <div style={{
        minHeight: '100vh',
        background: '#090910',
        display: 'flex',
        justifyContent: 'center',
      }}>
        {/* PC用サイドバー余白の背景 */}
        <div style={{
          position: 'fixed', inset: 0, zIndex: 0,
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.02) 1px,transparent 1px)',
          backgroundSize: '40px 40px',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'fixed', top: '-160px', left: '50%', transform: 'translateX(-50%)',
          width: '800px', height: '400px', borderRadius: '50%',
          background: 'radial-gradient(ellipse,rgba(255,61,110,0.08) 0%,transparent 70%)',
          zIndex: 0, pointerEvents: 'none',
        }} />

        {/* メインカラム: 最大480px, PCでは枠線+影 */}
        <div style={{
          position: 'relative', zIndex: 1,
          width: '100%', maxWidth: MAX_W,
          display: 'flex', flexDirection: 'column',
          // PC表示時のカード感
          boxShadow: '0 0 0 1px rgba(255,255,255,0.06), 0 32px 80px rgba(0,0,0,0.5)',
          background: '#090910',
          minHeight: '100vh',
        }}>

          {/* スクロールコンテンツ */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            paddingTop: SA.top,
            paddingBottom: `calc(72px + ${SA.bottom})`,
          }}>

            {/* ── ヘッダー ─────────────────────────────── */}
            <div style={{ padding: '20px 16px 0', textAlign: 'center' }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: 'rgba(255,61,110,0.1)', border: '1px solid rgba(255,61,110,0.28)',
                borderRadius: 20, padding: '5px 16px', marginBottom: 10,
              }}>
                <span style={{ fontSize: 11 }}>🎵</span>
                <span style={{ fontSize: 10, letterSpacing: 3, fontWeight: 800, color: '#ff3d6e', textTransform: 'uppercase' }}>コる九音楽祭</span>
              </div>
              <h1 style={{ fontSize: 24, fontWeight: 900, margin: '0 0 4px', letterSpacing: -0.5 }}>
                SNS<span style={{ color: '#ff3d6e' }}>マーケ</span>スケジューラー
              </h1>
              <p style={{ color: '#444', fontSize: 12, margin: 0 }}>データはこの端末に自動保存 💾</p>
            </div>

            {/* ── グローバルコントロール ─────────────────── */}
            <div style={{ padding: '14px 16px 0' }}>

              {/* 地域トグル + APIキーボタン */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <div style={{ display: 'flex', flex: 1, background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: 3 }}>
                  {['jp', 'en'].map((r) => (
                    <button
                      key={r}
                      onClick={() => setRegion(r)}
                      style={{
                        flex: 1, border: 'none', borderRadius: 9, cursor: 'pointer',
                        fontWeight: 800, fontSize: 13, padding: '10px 4px',
                        background: region === r ? 'linear-gradient(135deg,#ff3d6e,#ff6b42)' : 'transparent',
                        color: region === r ? '#fff' : '#555',
                      }}
                    >
                      {r === 'jp' ? '🇯🇵 日本向け' : '🌎 英語圏'}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setShowApiModal(true)}
                  style={{
                    height: 46,
                    background: geminiKey ? 'rgba(107,203,119,0.15)' : 'rgba(255,220,0,0.12)',
                    border: `1px solid ${geminiKey ? 'rgba(107,203,119,0.3)' : 'rgba(255,220,0,0.3)'}`,
                    color: geminiKey ? '#6bcb77' : '#ffd93d',
                    borderRadius: 12, padding: '0 14px', cursor: 'pointer',
                    fontSize: 12, fontWeight: 800, whiteSpace: 'nowrap',
                    display: 'flex', alignItems: 'center',
                  }}
                >
                  {geminiKey ? '🔑 AI設定済' : '🔑 APIキー設定'}
                </button>
              </div>

              {/* Buffer 全体警告バナー */}
              {totalWarn > 0 && (
                <div style={{
                  background: totalFull > 0 ? 'rgba(255,61,110,0.1)' : 'rgba(255,211,61,0.1)',
                  border: `1px solid ${totalFull > 0 ? 'rgba(255,61,110,0.3)' : 'rgba(255,211,61,0.3)'}`,
                  borderRadius: 12, padding: '10px 14px', marginBottom: 12,
                  display: 'flex', gap: 8, alignItems: 'center',
                }}>
                  <span style={{ fontSize: 18 }}>{totalFull > 0 ? '🚫' : '⚠️'}</span>
                  <div style={{ fontSize: 12, color: totalFull > 0 ? '#ff6b6b' : '#ffd93d', lineHeight: 1.5 }}>
                    {totalFull > 0
                      ? <><strong>{totalFull}つのSNS</strong>でBuffer枠が満杯です。Bufferタブでリセットしてください。</>
                      : <><strong>{totalWarn}つのSNS</strong>でBufferの残り枠が少なくなっています。</>}
                  </div>
                </div>
              )}

              {/* リリース日カウントダウン */}
              <div style={{ background: 'rgba(255,61,110,0.06)', border: '1px solid rgba(255,61,110,0.15)', borderRadius: 16, padding: '14px 16px', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, color: '#555', marginBottom: 5, letterSpacing: 1 }}>🗓️ リリース日</div>
                    <input
                      type="date"
                      value={releaseDate}
                      onChange={(e) => setReleaseDate(e.target.value)}
                      style={{
                        background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: 10, padding: '10px 12px', color: '#fff',
                        fontSize: 15, outline: 'none', width: '100%', boxSizing: 'border-box',
                        cursor: 'pointer',
                      }}
                    />
                  </div>
                  {countdown !== null && (
                    <div style={{ textAlign: 'center', minWidth: 64 }}>
                      <div style={{
                        fontSize: countdown <= 0 ? 28 : 36, fontWeight: 900, lineHeight: 1,
                        color: countdown <= 0 ? '#ff3d6e' : countdown <= 3 ? '#ff9a3c' : countdown <= 7 ? '#ffd93d' : '#6bcb77',
                      }}>
                        {countdown <= 0 ? '🎉' : countdown}
                      </div>
                      <div style={{ fontSize: 11, color: '#555', marginTop: 2 }}>
                        {countdown <= 0 ? 'リリース済!' : countdown === 1 ? '明日🔥' : '日前'}
                      </div>
                    </div>
                  )}
                </div>
                {countdown !== null && countdown > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <div style={{ display: 'flex', gap: 2, height: 4, borderRadius: 2, overflow: 'hidden', background: 'rgba(255,255,255,0.05)' }}>
                      {[14, 7, 3, 1, 0].map((d) => (
                        <div key={d} style={{ flex: 1, background: countdown <= d + 1 ? 'rgba(255,61,110,0.8)' : 'transparent' }} />
                      ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 3, fontSize: 9, color: '#2a2a3a' }}>
                      <span>2週前</span><span>1週前</span><span>3日前</span><span>前日</span><span>当日</span>
                    </div>
                  </div>
                )}
              </div>

              {/* プラットフォーム統計（3列×2行 = 6SNS）*/}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 12 }}>
                {platCounts.map((p) => (
                  <div key={p.id} style={{
                    background: 'rgba(255,255,255,0.03)', border: `1px solid ${p.color}30`,
                    borderRadius: 14, padding: '10px 6px', textAlign: 'center',
                    transition: 'background 0.2s',
                  }}>
                    <div style={{ fontSize: 20 }}>{p.icon}</div>
                    <div style={{ fontSize: 22, fontWeight: 900, color: p.color, lineHeight: 1.1 }}>{p.count}</div>
                    <div style={{ fontSize: 10, color: '#555', marginTop: 2 }}>{p.short}</div>
                    {(bufferCounts[p.id] ?? 0) >= BUFFER_WARN && (
                      <div style={{ fontSize: 9, color: (bufferCounts[p.id] ?? 0) >= BUFFER_MAX ? '#ff6b6b' : '#ffd93d', marginTop: 3 }}>
                        {(bufferCounts[p.id] ?? 0) >= BUFFER_MAX ? '🚫満杯' : `⚠️残${BUFFER_MAX - (bufferCounts[p.id] ?? 0)}`}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* ── タブコンテンツ ─────────────────────────── */}
            <div style={{ padding: '0 16px' }}>
              {tab === 'schedule'  && <ScheduleTab  posts={posts} setPosts={setPosts} region={region} geminiKey={geminiKey} releaseDate={releaseDate} />}
              {tab === 'countdown' && <CountdownTab posts={posts} releaseDate={releaseDate} />}
              {tab === 'hashtag'   && <HashtagTab   customTags={customTags} setCustomTags={setCustomTags} />}
              {tab === 'memo'      && <MemoTab      memos={memos} setMemos={setMemos} />}
              {tab === 'buffer'    && <BufferTab    posts={posts} bufferCounts={bufferCounts} setBufferCounts={setBufferCounts} />}
            </div>

          </div>{/* /スクロールコンテンツ */}

          {/* ── タブバー（PC: 下部固定, スマホ: iOS固定）── */}
          <div style={{
            position: 'sticky',
            bottom: 0,
            zIndex: 100,
            background: 'rgba(9,9,16,0.96)',
            backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            paddingBottom: SA.bottom,
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)' }}>
              {TABS.map((t) => {
                const hasBadge = t.id === 'buffer' && totalWarn > 0
                const isActive = tab === t.id
                return (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    style={{
                      position: 'relative', border: 'none', background: 'none',
                      cursor: 'pointer', padding: '10px 4px 8px',
                      minHeight: 56,
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2,
                    }}
                  >
                    <div style={{ position: 'relative' }}>
                      <span style={{ fontSize: 22 }}>{t.icon}</span>
                      {hasBadge && (
                        <div style={{
                          position: 'absolute', top: -4, right: -8, width: 17, height: 17,
                          borderRadius: '50%', background: totalFull > 0 ? '#ff3d6e' : '#ffd93d',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 9, fontWeight: 900, color: totalFull > 0 ? '#fff' : '#000',
                        }}>
                          {totalWarn}
                        </div>
                      )}
                    </div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: isActive ? '#ff3d6e' : '#444' }}>{t.label}</div>
                    {isActive && (
                      <div style={{ position: 'absolute', bottom: 6, width: 22, height: 2, background: '#ff3d6e', borderRadius: 1 }} />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

        </div>{/* /メインカラム */}
      </div>{/* /最外ラッパー */}

      {/* APIキー設定モーダル */}
      {showApiModal && (
        <ApiKeyModal
          geminiKey={geminiKey}
          onSave={handleSaveGeminiKey}
          onClose={() => setShowApiModal(false)}
        />
      )}
    </>
  )
}
