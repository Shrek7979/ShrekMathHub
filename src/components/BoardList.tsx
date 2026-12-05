import Link from 'next/link'
import { AuthorName } from '@/components/ListItems'
import { NOTICE, QUESTION } from '@/lib/curriculum'
import { timeAgo } from '@/lib/format'
import { countOf, type Post } from '@/lib/types'

/** 게시판 분류마다 아이콘과 색 (칩·왼쪽 색 띠·아이콘 동그라미·배지에 함께 씀) */
export const BOARD_STYLE: Record<string, { icon: string; bar: string; dot: string; badge: string; chip: string }> = {
  [NOTICE]: {
    icon: '📢',
    bar: 'bg-amber-400',
    dot: 'bg-gradient-to-br from-amber-300 to-orange-400',
    badge: 'bg-amber-100 text-amber-800',
    chip: 'border-amber-500 bg-gradient-to-r from-amber-400 to-orange-400 text-white shadow-md shadow-amber-200',
  },
  질문: {
    icon: '🙋',
    bar: 'bg-violet-500',
    dot: 'bg-gradient-to-br from-violet-400 to-fuchsia-500',
    badge: 'bg-violet-50 text-violet-700',
    chip: 'border-violet-500 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-md shadow-violet-200',
  },
  '수업 나눔': {
    icon: '🌱',
    bar: 'bg-emerald-500',
    dot: 'bg-gradient-to-br from-emerald-400 to-teal-500',
    badge: 'bg-emerald-50 text-emerald-700',
    chip: 'border-emerald-500 bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-200',
  },
  '평가·수행평가': {
    icon: '📝',
    bar: 'bg-rose-500',
    dot: 'bg-gradient-to-br from-rose-400 to-pink-500',
    badge: 'bg-rose-50 text-rose-700',
    chip: 'border-rose-500 bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md shadow-rose-200',
  },
  '교육과정·연수': {
    icon: '📚',
    bar: 'bg-sky-500',
    dot: 'bg-gradient-to-br from-sky-400 to-blue-500',
    badge: 'bg-sky-50 text-sky-700',
    chip: 'border-sky-500 bg-gradient-to-r from-sky-500 to-blue-500 text-white shadow-md shadow-sky-200',
  },
  '업무·생활': {
    icon: '☕',
    bar: 'bg-orange-500',
    dot: 'bg-gradient-to-br from-orange-400 to-amber-500',
    badge: 'bg-orange-50 text-orange-700',
    chip: 'border-orange-500 bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-200',
  },
  자유: {
    icon: '💬',
    bar: 'bg-slate-400',
    dot: 'bg-gradient-to-br from-slate-400 to-slate-600',
    badge: 'bg-slate-100 text-slate-600',
    chip: 'border-slate-600 bg-gradient-to-r from-slate-600 to-slate-500 text-white shadow-md shadow-slate-200',
  },
}
const FALLBACK = BOARD_STYLE['자유']
export const boardStyle = (c: string) => BOARD_STYLE[c] ?? FALLBACK

const DAY = 86_400_000

/** 게시판 목록 한 줄: 분류 색 띠 · 아이콘 · 제목 · 작성자 · 좋아요/댓글 */
export function BoardPostCard({ p }: { p: Post }) {
  const s = boardStyle(p.category)
  const notice = p.category === NOTICE
  const comments = countOf(p.comments)
  const likes = countOf(p.likes)
  const fresh = Date.now() - new Date(p.created_at).getTime() < DAY
  const question = p.category === QUESTION
  return (
    <li>
      <Link
        href={`/board/${p.id}`}
        className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border bg-white py-3 pl-5 pr-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${
          notice ? 'border-amber-200 bg-gradient-to-r from-amber-50 to-white' : 'border-slate-200/80 hover:border-slate-300'
        }`}
      >
        <span className={`absolute inset-y-0 left-0 w-1.5 ${s.bar}`} aria-hidden />
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl shadow-sm ring-2 ring-white transition group-hover:scale-110 group-hover:rotate-3 ${s.dot}`}
          aria-hidden
        >
          {s.icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className={`badge font-semibold ${s.badge}`}>{p.category}</span>
            {question &&
              (p.solved ? (
                <span className="badge bg-emerald-500 font-bold text-white">✔ 해결</span>
              ) : (
                <span className="badge bg-violet-100 font-semibold text-violet-700">답변 기다려요</span>
              ))}
            {fresh && <span className="badge animate-pulse bg-gradient-to-r from-pink-500 to-orange-400 font-bold text-white">NEW</span>}
          </span>
          <span className="mt-1 line-clamp-1 font-bold text-slate-900 transition group-hover:text-brand-700">{p.title}</span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
            <AuthorName author={p.author} />
            <span className="text-slate-300">·</span>
            <span>{timeAgo(p.created_at)}</span>
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1 text-xs font-semibold tabular-nums sm:flex-row sm:items-center sm:gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${likes > 0 ? 'bg-rose-50 text-rose-600' : 'text-slate-300'}`}
            title="좋아요"
          >
            ♥ {likes}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${comments > 0 ? 'bg-brand-50 text-brand-700' : 'text-slate-300'}`}
            title="댓글"
          >
            💬 {comments}
          </span>
        </span>
      </Link>
    </li>
  )
}
