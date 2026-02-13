'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import Pagination from '@/components/Pagination';

type ItemRow = { id: string; name: string; createdAt: string };

const PAGE_SIZE_KEY = 'items.pageSize';
const ALLOWED = [10, 20, 50] as const;

export default function ItemsTable() {
  const [page, setPage] = useState(1);

  const [pageSize, setPageSize] = useState<(typeof ALLOWED)[number]>(() => {
    if (typeof window === "undefined") return 10; // required as in Next.js, a 'use client' component can still be rendered on the server for SSR (to produce initial HTML)
    const raw = localStorage.getItem(PAGE_SIZE_KEY);
    const n = raw ? Number(raw) : 10;
    return (ALLOWED.includes(n as any) ? (n as any) : 10);
  });

  const [total, setTotal] = useState(0);
  const [items, setItems] = useState<ItemRow[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // load persisted pageSize
  useEffect(() => {
    const raw = localStorage.getItem(PAGE_SIZE_KEY);
    const n = raw ? Number(raw) : 10;
    if (ALLOWED.includes(n as any)) setPageSize(n as any);
  }, []);

  // persist pageSize
  useEffect(() => {
    localStorage.setItem(PAGE_SIZE_KEY, String(pageSize));
  }, [pageSize]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total, pageSize]);

  const prev = useRef<{page:number; pageSize:number} | null>(null);

  // fetch data
  useEffect(() => {
    console.debug( 'useEffect()', { page, pageSize, prev: prev.current });
    let cancelled = false;

    async function run() {
      setBusy(true);
      setError(null);

      try {
        const res = await fetch(`/api/items?page=${page}&pageSize=${pageSize}`, {
          credentials: 'include',
        });

        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j?.error ?? `HTTP ${res.status}`);
        }

        const data = await res.json();
        if (cancelled) return;

        setItems(data.items);
        setTotal(data.total);
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? 'Failed to load');
      } finally {
        if (!cancelled) setBusy(false);
      }
    }

    run();

    return () => {
      cancelled = true;
    };
  }, [page, pageSize]);

  // if pageSize changes, keep UX sane
  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <label>
          Per page:{' '}
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value) as any)}
          >
            {ALLOWED.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>

        <div style={{ opacity: 0.7 }}>
          Total: {total} (pages: {totalPages})
        </div>
      </div>

      {error && <div style={{ color: 'crimson' }}>{error}</div>}
      {busy && <div style={{ opacity: 0.7 }}>Loading…</div>}

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: '1px solid #ddd',
        }}
      >
        <thead>
          <tr>
            <th style={{ textAlign: 'left', padding: 10, borderBottom: '1px solid #ddd' }}>
              Name
            </th>
            <th style={{ textAlign: 'left', padding: 10, borderBottom: '1px solid #ddd' }}>
              Height
            </th>
            <th style={{ textAlign: 'left', padding: 10, borderBottom: '1px solid #ddd' }}>
              Weight
            </th>
            <th style={{ textAlign: 'left', padding: 10, borderBottom: '1px solid #ddd' }}>
              Source
            </th>
            <th style={{ textAlign: 'left', padding: 10, borderBottom: '1px solid #ddd' }}>
              Created At
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((it:any) => (
            <tr key={it.name}>
              <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>
                <Link href={`/items/${it.name}`}>{it.name}</Link>
              </td>
              <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>
                {it.height}
              </td>
              <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>
                {it.weight}
              </td>
              <td style={{ padding: 10, borderBottom: '1px solid #eee' }}>
                {it.from}
              </td>
              <td style={{ padding: 10, borderBottom: '1px solid #eee', opacity: 0.7 }}>
                { it.createdAt ? new Date(it.createdAt).toISOString() : ''}
              </td>
            </tr>
          ))}
          {!busy && items.length === 0 && (
            <tr>
              <td colSpan={2} style={{ padding: 10, opacity: 0.7 }}>
                No items.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
