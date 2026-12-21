"use client";

import { ArrowDown, ArrowUp, FileUp, Loader2, Plus, X } from "lucide-react";
import { useRef, useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { saveSiteContent } from "@/app/admin/actions/content";
import { siteContentSchemas } from "@/lib/schemas";
import type {
  AboutContent,
  Artwork,
  ContactContent,
  FoundersContent,
  HeroContent,
  HomepageFeaturedContent,
  PressKitContent,
  SiteContentKey,
  SocialContent,
} from "@/lib/types";
import { uploadToStorage } from "@/lib/upload";
import { SingleImageUpload } from "./ImageUpload";
import { adminBtn, Field, inputClass, Panel } from "./ui";

function useSave<K extends SiteContentKey>(key: K) {
  const [pending, start] = useTransition();
  const save = (value: unknown) => {
    const check = siteContentSchemas[key].safeParse(value);
    if (!check.success) {
      toast.error(check.error.issues[0]?.message ?? "Please check the form.");
      return;
    }
    start(async () => {
      const res = await saveSiteContent(key, check.data);
      if (res.ok) toast.success(res.message ?? "Saved.");
      else toast.error(res.error);
    });
  };
  return { pending, save };
}

function Section({
  id,
  title,
  description,
  pending,
  onSave,
  children,
}: {
  id: string;
  title: string;
  description: string;
  pending: boolean;
  onSave: () => void;
  children: ReactNode;
}) {
  return (
    <Panel className="scroll-mt-24">
      <form
        id={id}
        onSubmit={(e) => {
          e.preventDefault();
          onSave();
        }}
        className="flex flex-col gap-6"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-gunmetal pb-5 sm:flex-row sm:items-start">
          <div>
            <h2 className="font-serif text-2xl text-moonlight">{title}</h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-smoke">{description}</p>
          </div>
          <button type="submit" disabled={pending} className={adminBtn.primary}>
            {pending ? "Saving" : "Save"}
          </button>
        </div>
        {children}
      </form>
    </Panel>
  );
}

function HeroSection({ initial }: { initial: HeroContent }) {
  const [v, setV] = useState({ headline: "", subline: "", primary_button_label: "", ...initial });
  const { pending, save } = useSave("hero");
  return (
    <Section id="hero" title="Hero" description="The homepage opening. Empty fields use the built-in wording." pending={pending} onSave={() => save(v)}>
      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Headline (italic line)" htmlFor="hero-headline" hint="Default: Where shadow holds the light." className="md:col-span-2">
          <input id="hero-headline" className={inputClass} value={v.headline} onChange={(e) => setV({ ...v, headline: e.target.value })} />
        </Field>
        <Field label="Subline (small label)" htmlFor="hero-subline" hint="Default: Mixed media artist">
          <input id="hero-subline" className={inputClass} value={v.subline} onChange={(e) => setV({ ...v, subline: e.target.value })} />
        </Field>
        <Field label="Primary button label" htmlFor="hero-btn" hint="Default: View the Works">
          <input id="hero-btn" className={inputClass} value={v.primary_button_label} onChange={(e) => setV({ ...v, primary_button_label: e.target.value })} />
        </Field>
      </div>
    </Section>
  );
}

function AboutSection({ initial }: { initial: AboutContent }) {
  const [bio, setBio] = useState<string[]>(initial.biography?.length ? initial.biography : [""]);
  const [statement, setStatement] = useState(initial.statement ?? "");
  const [portrait, setPortrait] = useState(initial.portrait_url ?? "");
  const [materials, setMaterials] = useState(
    initial.materials?.length
      ? initial.materials
      : [
          { label: "Medium", value: "" },
          { label: "Process", value: "" },
          { label: "Influences", value: "" },
        ],
  );
  const { pending, save } = useSave("about");

  return (
    <Section
      id="about"
      title="About"
      description="Biography, artist statement, portrait and the materials list on the About page. The statement also appears on the homepage."
      pending={pending}
      onSave={() => save({ biography: bio, statement, portrait_url: portrait, materials })}
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
        <div className="flex flex-col gap-6">
          <Field label="Biography paragraphs">
            <div className="flex flex-col gap-3">
              {bio.map((p, i) => (
                <div key={i} className="flex gap-2">
                  <textarea
                    aria-label={`Paragraph ${i + 1}`}
                    rows={4}
                    className={inputClass}
                    value={p}
                    onChange={(e) => setBio(bio.map((x, j) => (j === i ? e.target.value : x)))}
                  />
                  <button type="button" className={adminBtn.icon} onClick={() => setBio(bio.filter((_, j) => j !== i))} aria-label={`Remove paragraph ${i + 1}`}>
                    <X className="h-4 w-4" strokeWidth={1.4} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => setBio([...bio, ""])} className="inline-flex w-fit items-center gap-2 text-xs uppercase tracking-[0.18em] text-silver hover:text-moonlight">
                <Plus className="h-3.5 w-3.5" /> Add paragraph
              </button>
            </div>
          </Field>
          <Field label="Artist statement" htmlFor="about-statement">
            <textarea id="about-statement" rows={4} className={inputClass} value={statement} onChange={(e) => setStatement(e.target.value)} />
          </Field>
          <Field label="Materials and practice" hint="Three short label and value pairs work best.">
            <div className="flex flex-col gap-3">
              {materials.map((m, i) => (
                <div key={i} className="grid grid-cols-[140px_1fr_auto] gap-2">
                  <input aria-label={`Label ${i + 1}`} className={inputClass} value={m.label} onChange={(e) => setMaterials(materials.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                  <input aria-label={`Value ${i + 1}`} className={inputClass} value={m.value} onChange={(e) => setMaterials(materials.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
                  <button type="button" className={adminBtn.icon} onClick={() => setMaterials(materials.filter((_, j) => j !== i))} aria-label={`Remove item ${i + 1}`}>
                    <X className="h-4 w-4" strokeWidth={1.4} />
                  </button>
                </div>
              ))}
              {materials.length < 8 ? (
                <button type="button" onClick={() => setMaterials([...materials, { label: "", value: "" }])} className="inline-flex w-fit items-center gap-2 text-xs uppercase tracking-[0.18em] text-silver hover:text-moonlight">
                  <Plus className="h-3.5 w-3.5" /> Add item
                </button>
              ) : null}
            </div>
          </Field>
        </div>
        <Field label="Portrait">
          <SingleImageUpload value={portrait || null} onChange={(u) => setPortrait(u ?? "")} folder="site" label="Portrait" />
        </Field>
      </div>
    </Section>
  );
}

function FoundersSection({ initial }: { initial: FoundersContent }) {
  const [name, setName] = useState(initial.name ?? "");
  const [role, setRole] = useState(initial.role ?? "");
  const [image, setImage] = useState(initial.image_url ?? "");
  const [story, setStory] = useState<string[]>(initial.story?.length ? initial.story : [""]);
  const [quote, setQuote] = useState(initial.quote ?? "");
  const { pending, save } = useSave("founders");

  return (
    <Section
      id="founders"
      title="Founders"
      description="The Founders page: photo, name, role, story and a short quote. Until a story is saved, the page shows placeholder text."
      pending={pending}
      onSave={() => save({ name, role, image_url: image, story, quote })}
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
        <div className="flex flex-col gap-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Field label="Name" htmlFor="founders-name">
              <input id="founders-name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Role" htmlFor="founders-role" hint="e.g. Founder and artist">
              <input id="founders-role" className={inputClass} value={role} onChange={(e) => setRole(e.target.value)} />
            </Field>
          </div>
          <Field label="Story paragraphs">
            <div className="flex flex-col gap-3">
              {story.map((p, i) => (
                <div key={i} className="flex gap-2">
                  <textarea
                    aria-label={`Story paragraph ${i + 1}`}
                    rows={4}
                    className={inputClass}
                    value={p}
                    onChange={(e) => setStory(story.map((x, j) => (j === i ? e.target.value : x)))}
                  />
                  <button type="button" className={adminBtn.icon} onClick={() => setStory(story.filter((_, j) => j !== i))} aria-label={`Remove paragraph ${i + 1}`}>
                    <X className="h-4 w-4" strokeWidth={1.4} />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => setStory([...story, ""])} className="inline-flex w-fit items-center gap-2 text-xs uppercase tracking-[0.18em] text-silver hover:text-moonlight">
                <Plus className="h-3.5 w-3.5" /> Add paragraph
              </button>
            </div>
          </Field>
          <Field label="Quote" htmlFor="founders-quote" hint="Optional. Shown under the story.">
            <textarea id="founders-quote" rows={3} className={inputClass} value={quote} onChange={(e) => setQuote(e.target.value)} />
          </Field>
        </div>
        <Field label="Photo">
          <SingleImageUpload value={image || null} onChange={(u) => setImage(u ?? "")} folder="site" label="Founder photo" />
        </Field>
      </div>
    </Section>
  );
}

function ContactSection({ initial }: { initial: ContactContent }) {
  const [v, setV] = useState({ email: "", location: "", ...initial });
  const { pending, save } = useSave("contact");
  return (
    <Section id="contact" title="Contact" description="Optional details shown on the Enquire page." pending={pending} onSave={() => save(v)}>
      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Email" htmlFor="contact-email">
          <input id="contact-email" type="email" className={inputClass} value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
        </Field>
        <Field label="Studio location" htmlFor="contact-location">
          <input id="contact-location" className={inputClass} value={v.location} onChange={(e) => setV({ ...v, location: e.target.value })} />
        </Field>
      </div>
    </Section>
  );
}

function SocialSection({ initial }: { initial: SocialContent }) {
  const [v, setV] = useState({ bio_line: "", follower_count: "", handle_display: "", highlights_note: "", ...initial });
  const { pending, save } = useSave("social");
  return (
    <Section id="social" title="Social" description="The profile block on the Instagram page. Follower count is typed by hand." pending={pending} onSave={() => save(v)}>
      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Bio line" htmlFor="social-bio" className="md:col-span-2">
          <input id="social-bio" className={inputClass} value={v.bio_line} onChange={(e) => setV({ ...v, bio_line: e.target.value })} />
        </Field>
        <Field label="Follower count" htmlFor="social-count" hint="e.g. 12.4k. Leave empty to hide.">
          <input id="social-count" className={inputClass} value={v.follower_count} onChange={(e) => setV({ ...v, follower_count: e.target.value })} />
        </Field>
        <Field label="Instagram handle to display" htmlFor="social-handle" hint="Without @. Leave empty to use the default.">
          <input id="social-handle" className={inputClass} value={v.handle_display} onChange={(e) => setV({ ...v, handle_display: e.target.value })} />
        </Field>
        <Field label="Highlights note" htmlFor="social-note" className="md:col-span-2">
          <input id="social-note" className={inputClass} value={v.highlights_note} onChange={(e) => setV({ ...v, highlights_note: e.target.value })} />
        </Field>
      </div>
    </Section>
  );
}

function PressKitSection({ initial }: { initial: PressKitContent }) {
  const [v, setV] = useState({ url: "", file_name: "", ...initial });
  const [pct, setPct] = useState<number | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const { pending, save } = useSave("press_kit");

  async function onFile(file?: File) {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) {
      toast.error("Please use a file under 25 MB.");
      return;
    }
    setPct(0);
    try {
      const url = await uploadToStorage(file, "site", setPct, { compress: false });
      const next = { url, file_name: file.name };
      setV(next);
      save(next);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setPct(null);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <Section id="press_kit" title="Press kit" description="Optional. When a file is set, a “Press kit” button appears on the Visibility page." pending={pending} onSave={() => save(v)}>
      <div className="flex flex-col gap-4">
        {v.url ? (
          <div className="flex items-center justify-between gap-4 border border-gunmetal px-4 py-3">
            <a href={v.url} target="_blank" rel="noopener noreferrer" className="truncate text-sm text-moonlight hover:text-silver">
              {v.file_name || v.url}
            </a>
            <button type="button" className={adminBtn.icon} onClick={() => setV({ url: "", file_name: "" })} aria-label="Remove press kit">
              <X className="h-4 w-4" strokeWidth={1.4} />
            </button>
          </div>
        ) : (
          <p className="text-sm text-smoke">No press kit uploaded.</p>
        )}
        <button type="button" disabled={pct !== null} onClick={() => input.current?.click()} className={`${adminBtn.ghost} w-fit`}>
          {pct !== null ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" strokeWidth={1.3} />}
          {pct !== null ? `Uploading ${pct}%` : v.url ? "Replace file" : "Upload file"}
        </button>
        <p className="text-xs text-smoke">After removing a file, press Save.</p>
        <input ref={input} type="file" accept=".pdf,.zip,image/*" className="sr-only" tabIndex={-1} onChange={(e) => onFile(e.target.files?.[0])} />
      </div>
    </Section>
  );
}

function FeaturedSection({ initial, artworks }: { initial: HomepageFeaturedContent; artworks: Artwork[] }) {
  const byId = new Map(artworks.map((a) => [a.id, a]));
  const [ids, setIds] = useState<string[]>((initial.artwork_ids ?? []).filter((id) => byId.has(id)));
  const { pending, save } = useSave("homepage_featured");
  const available = artworks.filter((a) => !ids.includes(a.id));

  function move(i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= ids.length) return;
    const next = [...ids];
    [next[i], next[j]] = [next[j], next[i]];
    setIds(next);
  }

  return (
    <Section
      id="homepage_featured"
      title="Homepage featured"
      description="Choose and order the works in the homepage strip. If none are chosen, works marked Featured are used, then the first six."
      pending={pending}
      onSave={() => save({ artwork_ids: ids })}
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-smoke">Selected, in order</p>
          {ids.length ? (
            <ol className="flex flex-col border border-gunmetal">
              {ids.map((id, i) => (
                <li key={id} className="flex items-center justify-between gap-3 border-b border-gunmetal/70 px-3 py-2 last:border-b-0">
                  <span className="truncate text-sm text-moonlight">
                    <span className="mr-3 text-smoke">{i + 1}</span>
                    {byId.get(id)?.title}
                    {byId.get(id)?.is_published === false ? <span className="ml-2 text-xs text-smoke">(hidden)</span> : null}
                  </span>
                  <span className="flex shrink-0">
                    <button type="button" className={adminBtn.icon} disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp className="h-4 w-4" strokeWidth={1.4} /></button>
                    <button type="button" className={adminBtn.icon} disabled={i === ids.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="h-4 w-4" strokeWidth={1.4} /></button>
                    <button type="button" className={adminBtn.icon} onClick={() => setIds(ids.filter((x) => x !== id))} aria-label="Remove"><X className="h-4 w-4" strokeWidth={1.4} /></button>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="border border-dashed border-gunmetal px-4 py-6 text-sm text-smoke">None selected: the automatic choice is used.</p>
          )}
        </div>
        <div>
          <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-smoke">Add a work</p>
          {available.length ? (
            <ul className="flex max-h-72 flex-col overflow-y-auto border border-gunmetal">
              {available.map((a) => (
                <li key={a.id} className="border-b border-gunmetal/70 last:border-b-0">
                  <button type="button" onClick={() => setIds([...ids, a.id])} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm text-smoke hover:bg-obsidian hover:text-moonlight">
                    <span className="truncate">{a.title}</span>
                    <Plus className="h-4 w-4 shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-smoke">{artworks.length ? "All works are selected." : "Add artworks first."}</p>
          )}
        </div>
      </div>
    </Section>
  );
}

export function ContentEditor({
  content,
  artworks,
}: {
  content: {
    hero: HeroContent;
    about: AboutContent;
    contact: ContactContent;
    social: SocialContent;
    press_kit: PressKitContent;
    homepage_featured: HomepageFeaturedContent;
    founders: FoundersContent;
  };
  artworks: Artwork[];
}) {
  return (
    <div className="flex flex-col gap-8">
      <HeroSection initial={content.hero} />
      <FeaturedSection initial={content.homepage_featured} artworks={artworks} />
      <AboutSection initial={content.about} />
      <FoundersSection initial={content.founders} />
      <SocialSection initial={content.social} />
      <ContactSection initial={content.contact} />
      <PressKitSection initial={content.press_kit} />
    </div>
  );
}
