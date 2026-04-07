/**
 * アプリ全体の定数
 * ここを変えれば全コンポーネントに反映される
 */

export const PLATFORMS = [
  { id: 'instagram', name: 'Instagram',   short: 'IG', color: '#E1306C', icon: '📸' },
  { id: 'tiktok',    name: 'TikTok',      short: 'TT', color: '#69C9D0', icon: '🎵' },
  { id: 'twitter',   name: 'X (Twitter)', short: 'X',  color: '#1DA1F2', icon: '✦'  },
  { id: 'youtube',   name: 'YouTube',     short: 'YT', color: '#FF0000', icon: '▶'  },
  { id: 'threads',   name: 'Threads',     short: 'TH', color: '#AAAAAA', icon: '🧵' },
  { id: 'facebook',  name: 'Facebook',    short: 'FB', color: '#1877F2', icon: '👥' },
]

export const BEST_TIMES = {
  jp: {
    instagram: ['18:00', '21:00', '12:00'],
    tiktok:    ['19:00', '23:00', '15:00'],
    twitter:   ['12:00', '18:00', '22:00'],
    youtube:   ['20:00', '14:00', '17:00'],
    threads:   ['19:00', '12:00', '21:00'],
    facebook:  ['19:00', '13:00', '20:00'],
  },
  en: {
    instagram: ['11:00', '14:00', '17:00'],
    tiktok:    ['07:00', '20:00', '18:00'],
    twitter:   ['09:00', '12:00', '17:00'],
    youtube:   ['15:00', '20:00', '12:00'],
    threads:   ['10:00', '14:00', '18:00'],
    facebook:  ['13:00', '19:00', '10:00'],
  },
}

export const POST_TYPES = [
  { id: 'mv',     label: 'MV公開',     emoji: '🎬', color: '#ff6b6b' },
  { id: 'teaser', label: 'ティーザー', emoji: '⚡', color: '#ffd93d' },
  { id: 'behind', label: 'メイキング', emoji: '🎭', color: '#6bcb77' },
  { id: 'story',  label: 'ストーリー', emoji: '✨', color: '#4d96ff' },
  { id: 'collab', label: 'コラボ告知', emoji: '🤝', color: '#c77dff' },
  { id: 'engage', label: 'エンゲージ', emoji: '💬', color: '#ff9a3c' },
  { id: 'live',   label: 'ライブ告知', emoji: '🔴', color: '#ff4444' },
  { id: 'repost', label: 'リポスト',   emoji: '🔁', color: '#44ddaa' },
]

export const HASHTAG_SETS = {
  jp_music: ['#新曲', '#オリジナル曲', '#MV公開', '#邦楽', '#音楽好きと繋がりたい', '#歌ってみた', '#弾いてみた', '#作曲', '#lyric'],
  trending: ['#fyp', '#foryou', '#viral', '#music', '#newmusic', '#indie', '#artist', '#nowplaying', '#spotify'],
  niche:    ['#シンガーソングライター', '#インディーズ', '#自主制作', '#DTM', '#宅録', '#バンド活動', '#音楽制作'],
  release:  ['#リリース', '#新曲リリース', '#MV', '#musicvideo', '#debut', '#streaming', '#AppleMusic'],
  threads:  ['#Threads', '#ThreadsMusic', '#音楽Threads', '#新曲情報', '#アーティスト', '#musicthread'],
  facebook: ['#Facebook音楽', '#新曲公開', '#MV公開', '#邦楽', '#音楽好き', '#フォローミー', '#musicvideo'],
}

export const HASHTAG_LABELS = {
  jp_music: '🇯🇵 日本語タグ',
  trending: '🔥 トレンド',
  niche:    '🎸 ニッチ',
  release:  '🚀 リリース',
  threads:  '🧵 Threads専用',
  facebook: '👥 Facebook専用',
}

export const DAYS = ['日', '月', '火', '水', '木', '金', '土']

export const COUNTDOWN_PLAN = [
  { day: -14, phase: '2週間前',         color: '#6bcb77', tasks: ['キービジュアル決定', 'ティーザー動画撮影', 'プレスリリース草稿'] },
  { day: -7,  phase: '1週間前',         color: '#4d96ff', tasks: ['ティーザー全SNS投稿', 'TikTokに15秒サビ', '予約リンク設置'] },
  { day: -3,  phase: '3日前',           color: '#ffd93d', tasks: ['メイキング映像をIG Stories', 'カウントダウンステッカー', 'X感謝メッセージ'] },
  { day: -1,  phase: '前日',            color: '#ff9a3c', tasks: ['全SNSで明日公開の予告', 'ファンへのDM/リプ返し', '再生回数目標を宣言'] },
  { day:  0,  phase: 'リリース当日 🎉', color: '#ff3d6e', tasks: ['YouTube MV公開', 'TikTok歌唱/ダンス動画', '全SNS一斉告知', 'ライブ配信でお礼'] },
  { day:  1,  phase: '翌日',            color: '#c77dff', tasks: ['ストリーミング数報告', 'リアクション動画紹介', 'コメント返し配信'] },
  { day:  7,  phase: '1週間後',         color: '#ff6b6b', tasks: ['チャート結果報告', 'ファンのリポスト紹介', '次回予告をほのめかす'] },
]

export const BUFFER_MAX  = 10
export const BUFFER_WARN = 7

export const INIT_BUFFER_COUNTS = {
  instagram: 0, tiktok: 0, twitter: 0, youtube: 0, threads: 0, facebook: 0,
}
