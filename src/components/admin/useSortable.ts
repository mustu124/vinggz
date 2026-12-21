"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { reorderRows } from "@/app/admin/actions/common";
import type { Table } from "@/app/admin/actions/shared";

/** Local list with optimistic up/down reordering saved through a server action. */
export function useSortable<T extends { id: string }>(table: Table, initial: T[]) {
  const [items, setItems] = useState(initial);
  const [source, setSource] = useState(initial);
  if (source !== initial) {
    setSource(initial);
    setItems(initial);
  }
  const [pending, start] = useTransition();

  function move(id: string, delta: number) {
    const i = items.findIndex((x) => x.id === id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    const prev = items;
    setItems(next);
    start(async () => {
      const res = await reorderRows(table, next.map((x) => x.id));
      if (!res.ok) {
        setItems(prev);
        toast.error(res.error);
      }
    });
  }

  return { items, setItems, move, pending };
}
