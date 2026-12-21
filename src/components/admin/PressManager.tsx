"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { setFlag } from "@/app/admin/actions/common";
import { deletePressMention, savePressMention } from "@/app/admin/actions/press";
import { pressSchema, type PressInput } from "@/lib/schemas";
import { PRESS_KINDS, type PressKind, type PressMention } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ConfirmDelete } from "./ConfirmDelete";
import { Drawer } from "./Drawer";
import { SingleImageUpload } from "./ImageUpload";
import { adminBtn, Field, inputClass, Toggle } from "./ui";
import { useSortable } from "./useSortable";

const KIND: Record<PressKind, string> = { press: "Press", exhibition: "Exhibition", award: "Award", feature: "Feature" };

function EntryForm({ entry, nextOrder, onDone }: { entry: PressMention | null; nextOrder: number; onDone: () => void }) {
  const [saving, start] = useTransition();
  const { register, control, handleSubmit, formState: { errors } } = useForm<PressInput, unknown, PressInput>({
    resolver: zodResolver(pressSchema) as never,
    defaultValues: {
      kind: entry?.kind ?? "press",
      title: entry?.title ?? "",
      outlet: entry?.outlet ?? "",
      url: entry?.url ?? "",
      published_on: entry?.published_on ?? "",
      logo_image: entry?.logo_image ?? "",
      is_visible: entry?.is_visible ?? true,
      sort_order: entry?.sort_order ?? nextOrder,
    },
  });

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={handleSubmit((values) =>
        start(async () => {
          const res = await savePressMention(entry?.id ?? null, values);
          if (res.ok) {
            toast.success(res.message ?? "Saved.");
            onDone();
          } else toast.error(res.error);
        }),
      )}
    >
      <div className="grid grid-cols-2 gap-6">
        <Field label="Kind" htmlFor="kind" error={errors.kind?.message}>
          <select id="kind" className={inputClass} {...register("kind")}>
            {PRESS_KINDS.map((k) => (
              <option key={k} value={k}>{KIND[k]}</option>
            ))}
          </select>
        </Field>
        <Field label="Date" htmlFor="published_on" error={errors.published_on?.message}>
          <input id="published_on" type="date" className={`${inputClass} [color-scheme:dark]`} {...register("published_on")} />
        </Field>
      </div>
      <Field label="Title" htmlFor="title" error={errors.title?.message}>
        <input id="title" className={inputClass} {...register("title")} />
      </Field>
      <Field label="Outlet or venue" htmlFor="outlet" error={errors.outlet?.message}>
        <input id="outlet" className={inputClass} {...register("outlet")} />
      </Field>
      <Field label="Link" htmlFor="url" error={errors.url?.message} hint="Optional. The whole row links here.">
        <input id="url" placeholder="https://…" className={inputClass} {...register("url")} />
      </Field>
      <Field label="Logo (optional)" hint="Shown in grey, turning white on hover. A transparent PNG works best.">
        <Controller
          control={control}
          name="logo_image"
          render={({ field }) => (
            <SingleImageUpload value={field.value || null} onChange={(u) => field.onChange(u ?? "")} folder="press" label="Logo" aspect="aspect-[3/2]" />
          )}
        />
      </Field>
      <div className="grid grid-cols-2 gap-6">
        <Field label="Order" htmlFor="sort_order" error={errors.sort_order?.message}>
          <input id="sort_order" type="number" className={inputClass} {...register("sort_order")} />
        </Field>
        <Field label="Visible">
          <Controller control={control} name="is_visible" render={({ field }) => <Toggle checked={Boolean(field.value)} onChange={field.onChange} label="Visible on the website" />} />
        </Field>
      </div>
      <button type="submit" disabled={saving} className={adminBtn.primary}>
        {saving ? "Saving" : entry ? "Save entry" : "Add entry"}
      </button>
    </form>
  );
}

export function PressManager({ entries }: { entries: PressMention[] }) {
  const router = useRouter();
  const { items, setItems, move, pending } = useSortable("press_mentions", entries);
  const [filter, setFilter] = useState<"all" | PressKind>("all");
  const [editing, setEditing] = useState<PressMention | null | "new">(null);
  const [toDelete, setToDelete] = useState<PressMention | null>(null);
  const [deleting, startDelete] = useTransition();
  const [, startFlag] = useTransition();
  const close = useCallback(() => setEditing(null), []);
  const shown = filter === "all" ? items : items.filter((e) => e.kind === filter);

  return (
    <>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by kind">
          {(["all", ...PRESS_KINDS] as const).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={filter === k}
              onClick={() => setFilter(k)}
              className={cn(
                "border px-3 py-1.5 text-[11px] uppercase tracking-[0.18em] transition-colors",
                filter === k ? "border-silver text-moonlight" : "border-gunmetal text-smoke hover:text-moonlight",
              )}
            >
              {k === "all" ? "All" : KIND[k]}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setEditing("new")} className={adminBtn.primary}>
          <Plus className="h-4 w-4" /> Add entry
        </button>
      </div>

      {shown.length ? (
        <div className="overflow-x-auto border border-gunmetal">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-gunmetal bg-graphite text-[11px] uppercase tracking-[0.18em] text-smoke">
              <tr>
                <th scope="col" className="w-20 px-3 py-3 font-medium">Order</th>
                <th scope="col" className="px-3 py-3 font-medium">Entry</th>
                <th scope="col" className="px-3 py-3 font-medium">Kind</th>
                <th scope="col" className="px-3 py-3 font-medium">Date</th>
                <th scope="col" className="px-3 py-3 font-medium">Visible</th>
                <th scope="col" className="px-3 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((e) => {
                const i = items.findIndex((x) => x.id === e.id);
                return (
                  <tr key={e.id} className="border-b border-gunmetal/70 last:border-b-0 hover:bg-graphite/50">
                    <td className="px-3 py-3">
                      <div className="flex">
                        <button type="button" className={adminBtn.icon} disabled={i === 0 || pending || filter !== "all"} onClick={() => move(e.id, -1)} aria-label={`Move ${e.title} up`}><ArrowUp className="h-4 w-4" strokeWidth={1.4} /></button>
                        <button type="button" className={adminBtn.icon} disabled={i === items.length - 1 || pending || filter !== "all"} onClick={() => move(e.id, 1)} aria-label={`Move ${e.title} down`}><ArrowDown className="h-4 w-4" strokeWidth={1.4} /></button>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-serif text-lg text-moonlight">{e.title}</p>
                      <p className="flex items-center gap-2 text-xs text-smoke">
                        {e.outlet || "—"}
                        {e.url ? (
                          <a href={e.url} target="_blank" rel="noopener noreferrer" aria-label="Open link" className="hover:text-moonlight"><ExternalLink className="h-3 w-3" /></a>
                        ) : null}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-smoke">{KIND[e.kind]}</td>
                    <td className="px-3 py-3 text-smoke">{e.published_on ?? "—"}</td>
                    <td className="px-3 py-3">
                      <Toggle
                        checked={Boolean(e.is_visible)}
                        label={`Visible: ${e.title}`}
                        onChange={(v) => {
                          setItems((l) => l.map((x) => (x.id === e.id ? { ...x, is_visible: v } : x)));
                          startFlag(async () => {
                            const r = await setFlag("press_mentions", e.id, "is_visible", v);
                            if (!r.ok) {
                              toast.error(r.error);
                              setItems((l) => l.map((x) => (x.id === e.id ? { ...x, is_visible: !v } : x)));
                            }
                          });
                        }}
                      />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex justify-end gap-1">
                        <button type="button" className={adminBtn.icon} onClick={() => setEditing(e)} aria-label={`Edit ${e.title}`}><Pencil className="h-4 w-4" strokeWidth={1.4} /></button>
                        <button type="button" className={adminBtn.icon} onClick={() => setToDelete(e)} aria-label={`Delete ${e.title}`}><Trash2 className="h-4 w-4" strokeWidth={1.4} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filter !== "all" ? <p className="border-t border-gunmetal px-4 py-2 text-xs text-smoke">Switch to “All” to reorder.</p> : null}
        </div>
      ) : (
        <div className="border border-dashed border-gunmetal px-6 py-16 text-center">
          <p className="font-serif text-2xl text-moonlight">Nothing here yet</p>
          <p className="mt-2 text-sm text-smoke">Add exhibitions, press, awards and features.</p>
        </div>
      )}

      <Drawer open={editing !== null} title={editing === "new" ? "Add entry" : "Edit entry"} onClose={close}>
        {editing !== null ? (
          <EntryForm
            key={editing === "new" ? "new" : editing.id}
            entry={editing === "new" ? null : editing}
            nextOrder={(items.length + 1) * 10}
            onDone={() => {
              close();
              router.refresh();
            }}
          />
        ) : null}
      </Drawer>

      <ConfirmDelete
        open={Boolean(toDelete)}
        title="Delete this entry?"
        description="It will be removed from the Visibility page."
        pending={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          const t = toDelete;
          if (!t) return;
          startDelete(async () => {
            const r = await deletePressMention(t.id);
            if (r.ok) {
              toast.success(r.message ?? "Deleted.");
              setItems((l) => l.filter((x) => x.id !== t.id));
              setToDelete(null);
              router.refresh();
            } else toast.error(r.error);
          });
        }}
      />
    </>
  );
}
