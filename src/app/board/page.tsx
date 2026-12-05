'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { Gate } from '@/components/Gate'
import { BoardPostCard, boardStyle } from '@/components/BoardList'
import { POST_LIST_COLUMNS } from '@/components/ListItems'
import { Empty, LoadError, Spinner } from '@/components/ui'
import { BOARD_CATEGORIES, NOTICE } from '@/lib/curriculum'
import { appendNew, POST_SEARCH_FIELDS, searchFilters } from '@/lib/format'
import { supabase } from '@/lib/supabase'
import type { Post } from '@/lib/types'

const PAGE = 30

export default function BoardPage() {
  return (
    <Gate>
      <Suspense fallback={<Spinner />}>
        <Board />
      </Suspense>
    </Gate>
  )
}

function Board() {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const category = params.get('category') ?? ''
  const q = params.get('q') ?? ''
  const [search, setSearch] = useState(q)
  const [items, setItems] = useState<Post[] | null>(null)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [notices, setNotices] = useState<Post[]>([])
  const [loadingMore, setLoadingMore] = useState(false)
  const [failed, setFailed] = useState(false)
  const [reload, setReload] = useState(0)
  const showPinned = !category && !q

  function setParam(changes: Record<string, string>) {
    const next = new URLSearchParams(params.toString())
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    router.replace(`${pathname}?${next.toString()}`, { scroll: false })
  }

  useEffect(() => {
    setSearch(q)
  }, [q])

  useEffect(() => {
    setPage(0)
    setItems(null)
  }, [category, q])

  // 전체 보기에서는 공지를 맨 위에 따로 고정
  useEffect(() => {
    if (!showPinned) return setNotices([])
    let cancelled = false
    supabase
      .from('posts')
      .select(POST_LIST_COLUMNS)
      .eq('category', NOTICE)
      .order('created_at', { ascending: false })
      .limit(3)
      .then(({ data }) => !cancelled && setNotices((data as unknown as Post[]) ?? []))
    return () => {
      cancelled = true
    }
  }, [showPinned, reload])

  useEffect(() => {
    let cancelled = false
    setFailed(false)
    let query = supabase.from('posts').select(POST_LIST_COLUMNS, { count: 'exact' })
    if (category) query = query.eq('category', category)
    else if (!q) query = query.neq('category', NOTICE)
    for (const f of searchFilters(q, POST_SEARCH_FIELDS)) query = query.or(f)
    query
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(page * PAGE, page * PAGE + PAGE - 1)
      .then(({ data, count, error }) => {
        if (cancelled) return
        setLoadingMore(false)
        if (error) return setFailed(true)
        const rows = (data as unknown as Post[]) ?? []
        setItems((prev) => (page === 0 ? rows : appendNew(prev, rows)))
        setTotal(count ?? 0)
      })
    return () => {
      cancelled = true
    }
  }, [category, q, page, reload])

  return (
    <div>
      {/* 머리: 색이 도는 배너 + 글쓰기 */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-teal-500 px-6 py-7 text-white shadow-lg sm:px-8">
        <span className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/10" aria-hidden />
        <span className="pointer-events-none absolute -bottom-16 right-24 h-36 w-36 rounded-full bg-amber-300/20" aria-hidden />
        <span className="pointer-events-none absolute right-6 top-4 select-none text-5xl opacity-30 sm:text-6xl" aria-hidden>
          ∑ π √
        </span>
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white/80">선생님들의 이야기 광장</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">게시판</h1>
            <p className="mt-1.5 text-sm text-white/85">
              수업 고민, 평가 아이디어, 연수 소식까지 편하게 나눠요
              {items !== null && <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold">{total}개의 글</span>}
            </p>
          </div>
          <Link
            href={`/board/new${category ? `?category=${encodeURIComponent(category)}` : ''}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-brand-700 shadow-md transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            ✏️ 글쓰기
          </Link>
        </div>
      </div>

      {/* 분류: 고르면 그 분류 색으로 채워짐 */}
      <div className="mt-5 flex flex-wrap gap-2">
        {['', NOTICE, ...BOARD_CATEGORIES].map((c) => {
          const on = category === c
          const st = c ? boardStyle(c) : null
          return (
            <button
              key={c || 'all'}
              onClick={() => setParam({ category: c })}
              className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition hover:-translate-y-0.5 ${
                on
                  ? st
                    ? st.chip
                    : 'border-brand-600 bg-gradient-to-r from-brand-600 to-teal-500 text-white shadow-md shadow-brand-200'
                  : 'border-slate-200 bg-white text-slate-600 shadow-sm hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              <span aria-hidden>{st ? st.icon : '✨'}</span>
              {c === NOTICE ? '공지' : c || '전체'}
            </button>
          )
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          setParam({ q: search.trim() })
        }}
        className="mt-3 flex gap-2"
      >
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden>
            🔍
          </span>
          <input
            className="input rounded-full pl-9"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="제목·내용에서 찾기"
          />
        </div>
        <button className="btn-secondary shrink-0 rounded-full">찾기</button>
      </form>

      {notices.length > 0 && (
        <ul className="mt-4 space-y-2">
          {notices.map((p) => (
            <BoardPostCard key={p.id} p={p} />
          ))}
        </ul>
      )}

      <div className="mt-4">
        {failed ? (
          <LoadError
            onRetry={() => {
              setItems(null)
              setPage(0)
              setReload((n) => n + 1)
            }}
          />
        ) : items === null ? (
          <Spinner />
        ) : items.length === 0 && notices.length > 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            아직 다른 글이 없어요.{' '}
            <Link href="/board/new" className="font-semibold text-brand-700">
              첫 글 쓰기 →
            </Link>
          </p>
        ) : items.length === 0 ? (
          <Empty
            action={
              <Link href="/board/new" className="btn-primary btn-sm">
                글쓰기
              </Link>
            }
          >
            {category || q ? '조건에 맞는 글이 없어요.' : '아직 글이 없어요. 첫 이야기를 들려주세요!'}
          </Empty>
        ) : (
          <>
            <ul className="space-y-2">
              {items.map((p) => (
                <BoardPostCard key={p.id} p={p} />
              ))}
            </ul>
            {items.length < total && (
              <div className="mt-4 text-center">
                <button
                  className="btn-secondary"
                  disabled={loadingMore}
                  onClick={() => {
                    setLoadingMore(true)
                    setPage((p) => p + 1)
                  }}
                >
                  더 보기 ({total - items.length}개 남음)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
