import { useEffect, useRef, useState } from 'react';
import { portalListNotices, type PortalNotice } from '../../../shared/api/academic.generated';
import { watchNotices } from '../../../shared/api/noticeStream';
import type { Api } from './learning';

export function useNotices(api: Api, groupId?: number) {
  const { token, revision } = api;
  const [items, setItems] = useState<PortalNotice[]>();
  const [toast, setToast] = useState<PortalNotice>();
  const [version, invalidate] = useState(0);
  const known = useRef<Set<number> | undefined>(undefined);
  const fail = useRef(api.fail);
  fail.current = api.fail;

  useEffect(() => {
    known.current = undefined;
    setItems(undefined);
    setToast(undefined);
    if (!groupId) return;
    // The stream sends a refresh frame on connection. Keep a fallback for buffering proxies.
    const refresh = () => invalidate(n => n + 1);
    const fallback = window.setTimeout(refresh, 900);
    const stop = watchNotices(groupId, token, () => {
      window.clearTimeout(fallback);
      refresh();
    }, error => fail.current(error));
    return () => { window.clearTimeout(fallback); stop(); };
  }, [groupId, token]);

  useEffect(() => {
    if (!groupId || !version) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function load(id: number) {
      try {
        const rows = await portalListNotices({ groupId: id }, token, signal);
        if (signal.aborted) return;
        const previous = known.current;
        const fresh = previous && rows.find(row => !row.readAt && !previous.has(row.id));
        known.current = new Set(rows.map(row => row.id));
        setItems(rows);
        setToast(current => fresh ?? rows.find(row => row.id === current?.id && !row.readAt));
      } catch (error) {
        if (!signal.aborted) fail.current(error);
      }
    }
    void load(groupId);
    return () => controller.abort();
  }, [groupId, token, revision, version]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(undefined), 5500);
    return () => window.clearTimeout(timer);
  }, [toast?.id]);

  return { items, toast, dismiss: () => setToast(undefined) };
}
