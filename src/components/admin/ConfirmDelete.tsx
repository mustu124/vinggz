"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { EASE } from "@/lib/motion";
import { adminBtn, inputClass } from "./ui";

/** Elegant confirmation modal. With `requireText`, the user must type it to confirm. */
export function ConfirmDelete({
  open,
  title,
  description,
  requireText,
  pending,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  requireText?: string;
  pending?: boolean;
  onCancel: () => void;
  onConfirm: (typed: string) => void;
}) {
  const [typed, setTyped] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [lastOpen, setLastOpen] = useState(open);
  if (lastOpen !== open) {
    setLastOpen(open);
    if (open) setTyped("");
  }

  useEffect(() => {
    if (!open) return;
    (inputRef.current ?? cancelRef.current)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, pending, onCancel]);

  const matches = !requireText || typed.trim() === requireText.trim();

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
        >
          <button type="button" aria-label="Cancel" className="absolute inset-0 bg-obsidian/85 backdrop-blur-sm" onClick={() => !pending && onCancel()} />
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-desc"
            className="relative w-full max-w-md border border-gunmetal bg-graphite p-7"
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 8, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <h2 id="confirm-title" className="font-serif text-3xl text-moonlight">
              {title}
            </h2>
            <p id="confirm-desc" className="mt-3 text-sm leading-relaxed text-smoke">
              {description}
            </p>
            <form
              className="mt-6 flex flex-col gap-5"
              onSubmit={(e) => {
                e.preventDefault();
                if (matches && !pending) onConfirm(typed);
              }}
            >
              {requireText ? (
                <label className="flex flex-col gap-2 text-xs text-smoke">
                  <span>
                    Type <span className="font-medium text-moonlight">{requireText}</span> to confirm
                  </span>
                  <input ref={inputRef} value={typed} onChange={(e) => setTyped(e.target.value)} className={inputClass} autoComplete="off" />
                </label>
              ) : null}
              <div className="flex justify-end gap-3">
                <button ref={cancelRef} type="button" onClick={onCancel} disabled={pending} className={adminBtn.ghost}>
                  Cancel
                </button>
                <button type="submit" disabled={!matches || pending} className={adminBtn.danger}>
                  {pending ? "Deleting" : "Delete"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
