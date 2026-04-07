/**
 * localStorage ユーティリティ
 * 全データ永続化の単一窓口
 */

export const STORAGE_KEYS = {
  posts:        'kuru_posts',
  memos:        'kuru_memos',
  customTags:   'kuru_customTags',
  releaseDate:  'kuru_releaseDate',
  region:       'kuru_region',
  geminiKey:    'kuru_geminiKey',   // ← 全ファイル共通でこの名前を使う
  bufferCounts: 'kuru_bufferCounts',
}

export function lsGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw !== null ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.warn('[localStorage] write failed:', e)
  }
}
