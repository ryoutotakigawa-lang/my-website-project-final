/**
 * Gemini API 通信モジュール — 唯一の呼び出し口
 *
 * 仕様:
 *   - エンドポイント : v1（本番安定版）
 *   - モデル        : gemini-2.0-flash
 *   - プロパティ名  : キャメルケース厳守 (generationConfig, maxOutputTokens)
 *   - 引数          : geminiKey （全コンポーネントでこの名前に統一）
 */

const ENDPOINT =
  'https://generativelanguage.googleapis.com/v1/models/gemini-2.0-flash:generateContent'

/**
 * 日本語キャプションを英語圏向けに最適化する
 * @param {string} japaneseText - 日本語の投稿文
 * @param {string} platform     - SNS名 (例: "Instagram")
 * @param {string} geminiKey    - Google AI StudioのAPIキー
 * @returns {{ translated: string, hashtags: string[], tip: string }}
 */
export async function localizeCaption(japaneseText, platform, geminiKey) {
  // ── 前提チェック ────────────────────────────────────────
  if (!geminiKey || geminiKey.trim() === '') {
    throw new Error('APIキーが設定されていません。画面上部の「🔑 APIキー設定」から入力してください。')
  }
  if (!japaneseText || japaneseText.trim() === '') {
    throw new Error('翻訳するキャプションを入力してください。')
  }

  // ── プロンプト ──────────────────────────────────────────
  const prompt = `You are a professional music marketing expert. Your job is to localize Japanese artist social media captions for English-speaking audiences (US, UK, Australia, Canada).

Translate and optimize the following Japanese caption for ${platform}.
Requirements:
- Sound natural and culturally resonant in English (NOT a literal translation)
- Match the tone and style of ${platform} users
- Be engaging and authentic
- Include 3 to 5 relevant English hashtags

Japanese input:
"${japaneseText.trim()}"

IMPORTANT: Respond with ONLY a valid JSON object. No markdown. No code blocks. No explanation. Just the raw JSON.
Format exactly like this:
{"translated":"your English caption here","hashtags":["#tag1","#tag2","#tag3"],"tip":"one short actionable marketing tip"}`

  // ── APIリクエスト ───────────────────────────────────────
  let response
  try {
    response = await fetch(`${ENDPOINT}?key=${geminiKey.trim()}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        // キャメルケース厳守: generationConfig / maxOutputTokens / temperature
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 512,
        },
      }),
    })
  } catch (networkError) {
    throw new Error(
      'ネットワークエラー: インターネット接続を確認してください。\n' +
      networkError.message
    )
  }

  // ── HTTPステータスチェック ─────────────────────────────
  if (!response.ok) {
    let apiErrorMessage = `HTTPエラー (${response.status})`
    try {
      const errBody = await response.json()
      if (errBody?.error?.message) {
        apiErrorMessage = errBody.error.message
      }
    } catch {
      // JSONでなければそのまま
    }

    switch (response.status) {
      case 400:
        throw new Error(`リクエストエラー(400): ${apiErrorMessage}`)
      case 403:
        throw new Error(
          'APIキーが無効です(403)。Google AI Studio (aistudio.google.com) でキーを確認してください。'
        )
      case 404:
        throw new Error(
          'モデルが見つかりません(404)。APIキーで gemini-2.0-flash が利用可能か確認してください。'
        )
      case 429:
        throw new Error(
          'レート制限(429): リクエストが多すぎます。しばらく待ってから再試行してください。'
        )
      case 500:
      case 503:
        throw new Error(
          `Googleサーバーエラー(${response.status}): しばらく待ってから再試行してください。`
        )
      default:
        throw new Error(apiErrorMessage)
    }
  }

  // ── レスポンス本文の取得 ───────────────────────────────
  const data = await response.json()

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!rawText) {
    const finishReason = data?.candidates?.[0]?.finishReason ?? '不明'
    throw new Error(
      `AIからのレスポンスが空でした (finishReason: ${finishReason})。\n再試行するか、入力内容を変えてみてください。`
    )
  }

  // ── JSON抽出・パース ────────────────────────────────────
  // マークダウンのコードブロックや前後の余分なテキストを除去
  const cleaned = rawText
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim()

  // { ... } の部分だけを正規表現で抜き出す（最も外側の波括弧）
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error(
      `AIの返答をJSONとして解析できませんでした。\n` +
      `受信内容: ${rawText.slice(0, 200)}`
    )
  }

  let parsed
  try {
    parsed = JSON.parse(jsonMatch[0])
  } catch (parseError) {
    throw new Error(
      `JSON解析エラー: ${parseError.message}\n` +
      `受信内容: ${jsonMatch[0].slice(0, 200)}`
    )
  }

  // ── 返却 ───────────────────────────────────────────────
  return {
    translated: typeof parsed.translated === 'string' ? parsed.translated : '',
    hashtags:   Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
    tip:        typeof parsed.tip === 'string' ? parsed.tip : '',
  }
}
