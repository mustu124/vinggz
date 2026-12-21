"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { buttonClasses, Shimmer } from "@/components/ui/Button";
import { WhatsAppGlyph } from "@/components/ui/icons";
import { env } from "@/lib/env";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { whatsappUrl } from "@/lib/whatsapp";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80, "That name is a little long."),
  phone: z
    .string()
    .trim()
    .max(25, "Please check the number.")
    .refine((v) => v === "" || /^[+\d][\d\s()-]{6,}$/.test(v), "Please enter a valid phone number, or leave it empty."),
  artwork: z.string().max(200),
  message: z.string().trim().min(5, "Please add a short message.").max(1000, "Please keep it under 1000 characters."),
});

type Values = z.infer<typeof schema>;

function FieldError({ id, msg }: { id: string; msg?: string }) {
  return (
    <AnimatePresence>
      {msg ? (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="mt-2 font-serif text-base italic text-[#d8b0b0]"
        >
          {msg}
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}

/**
 * No data is stored or emailed. On submit the fields are turned into a
 * WhatsApp message and wa.me opens with it pre-filled.
 */
export function EnquiryForm({ artworks }: { artworks: string[] }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", artwork: "", message: "" },
    mode: "onTouched",
  });

  const onSubmit = (v: Values) => {
    const lines = [
      `Hello ${env.artistName},`,
      "",
      v.message,
      "",
      v.artwork ? `Artwork: ${v.artwork}` : "Artwork: general enquiry",
      `Name: ${v.name}`,
      v.phone ? `Phone: ${v.phone}` : null,
    ].filter((l): l is string => l !== null);
    window.open(whatsappUrl(lines.join("\n")), "_blank", "noopener,noreferrer");
  };

  const field =
    "w-full border-0 border-b bg-transparent px-0 py-3 font-serif text-xl text-moonlight placeholder:text-smoke transition-colors duration-700 focus:outline-none focus-visible:outline-none";
  const ok = "border-gunmetal focus:border-silver";
  const bad = "border-[#b98a8a] focus:border-[#d8b0b0]";


  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-10">
      <div className="grid gap-10 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-name" className="label text-smoke">
            Name
          </label>
          <input
            id="enq-name"
            autoComplete="name"
            placeholder="Your name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "enq-name-error" : undefined}
            className={cn(field, errors.name ? bad : ok)}
            {...register("name")}
          />
          <FieldError id="enq-name-error" msg={errors.name?.message} />
        </div>
        <div>
          <label htmlFor="enq-phone" className="label text-smoke">
            Phone <span className="normal-case tracking-normal text-smoke">(optional)</span>
          </label>
          <input
            id="enq-phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 ..."
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "enq-phone-error" : undefined}
            className={cn(field, errors.phone ? bad : ok)}
            {...register("phone")}
          />
          <FieldError id="enq-phone-error" msg={errors.phone?.message} />
        </div>
      </div>

      <div>
        <label htmlFor="enq-artwork" className="label text-smoke">
          Artwork of interest
        </label>
        <select id="enq-artwork" className={cn(field, ok, "cursor-pointer appearance-none bg-obsidian")} {...register("artwork")}>
          <option value="">A general enquiry</option>
          {artworks.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
          <option value="A commission">A commission</option>
        </select>
      </div>

      <div>
        <label htmlFor="enq-message" className="label text-smoke">
          Message
        </label>
        <textarea
          id="enq-message"
          rows={5}
          placeholder="Tell the studio what you would like to know."
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "enq-message-error" : undefined}
          className={cn(field, errors.message ? bad : ok, "resize-none leading-relaxed")}
          {...register("message")}
        />
        <FieldError id="enq-message-error" msg={errors.message?.message} />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-sm leading-relaxed text-smoke">
          Nothing is stored on this website. Your message opens in WhatsApp, ready to send.
        </p>
        <button type="submit" disabled={isSubmitting} className={buttonClasses("solid-silver", "lg")}>
          <Shimmer variant="solid-silver" />
          <span className="relative z-[1] inline-flex items-center gap-3">
            <WhatsAppGlyph className="h-4 w-4" />
            Send on WhatsApp
          </span>
        </button>
      </div>
    </form>
  );
}
