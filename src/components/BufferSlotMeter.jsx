import { BUFFER_MAX, BUFFER_WARN } from '../utils/constants.js'

const TAP = { minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }

export default function BufferSlotMeter({ platform, count, onExport, onReset }) {
  const remaining = BUFFER_MAX - count
  const pct       = (count / BUFFER_MAX) * 100
  const isWarn    = count >= BUFFER_WARN
  const isFull    = count >= BUFFER_MAX
  const barColor  = isFull ? '#ff3d6e' : isWarn ? '#ffd93d' : '#6bcb77'

  return (
    <div style={{
      background: `${platform.color}10`,
      border: `1px solid ${platform.color}30`,
      borderRadius: 14,
      padding: '12px 14px',
      marginBottom: 10,
    }}>
      {/* ヘッダー行 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 20 }}>{platform.icon}</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: platform.color }}>{platform.name}</div>
            <div style={{ fontSize: 10, color: '#555' }}>Buffer予約枠</div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 24, fontWeight: 900, color: barColor, lineHeight: 1 }}>
            {isFull ? '🚫' : count}
            <span style={{ fontSize: 12, color: '#555', fontWeight: 400 }}>/{BUFFER_MAX}</span>
          </div>
          <div style={{ fontSize: 10, color: isWarn ? '#ffd93d' : '#555' }}>
            {isFull ? '上限到達' : `残り${remaining}件`}
          </div>
        </div>
      </div>

      {/* プログレスバー */}
      <div style={{ height: 5, background: 'rgba(255,255,255,0.07)', borderRadius: 3, marginBottom: 10, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, background: barColor, borderRadius: 3, transition: 'width 0.4s' }} />
      </div>

      {/* 警告バナー */}
      {isWarn && !isFull && (
        <div style={{ background: 'rgba(255,211,61,0.12)', border: '1px solid rgba(255,211,61,0.3)', borderRadius: 9, padding: '8px 10px', marginBottom: 10 }}>
          <div style={{ fontSize: 11, color: '#ffd93d', lineHeight: 1.5 }}>
            ⚠️ 残り<strong>{remaining}枠</strong>です。投稿完了後に「リセット」で枠を回収してください。
          </div>
        </div>
      )}
      {isFull && (
        <div style={{ background: 'rgba(255,61,110,0.12)', border: '1px solid rgba(255,61,110,0.3)', borderRadius: 9, padding: '8px 10px', marginBottom: 10 }}>
          <div style={{ fontSize: 11, color: '#ff6b6b', lineHeight: 1.5 }}>
            🚫 空き枠がありません。投稿完了後にリセットしてから追加予約してください。
          </div>
        </div>
      )}

      {/* ボタン行 */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          disabled={isFull}
          onClick={onExport}
          style={{
            flex: 2, ...TAP,
            background: isFull ? 'rgba(255,255,255,0.04)' : 'linear-gradient(135deg,#ff3d6e,#ff6b42)',
            border: 'none',
            color: isFull ? '#444' : '#fff',
            borderRadius: 10,
            fontSize: 12,
            fontWeight: 800,
            cursor: isFull ? 'not-allowed' : 'pointer',
          }}
        >
          {isFull ? '🚫 上限到達' : '📋 Bufferへコピー'}
        </button>
        <button
          onClick={onReset}
          style={{
            flex: 1, ...TAP,
            background: 'rgba(107,203,119,0.12)',
            border: '1px solid rgba(107,203,119,0.3)',
            color: '#6bcb77',
            borderRadius: 10,
            fontSize: 12,
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          ↩️ リセット
        </button>
      </div>
    </div>
  )
}
