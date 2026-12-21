import type { Metadata } from "next";
import { EnquireButton } from "@/components/EnquireButton";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Container } from "@/components/ui/Container";
import { Divider } from "@/components/ui/Divider";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { getArtworks, getSiteContent } from "@/lib/data";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Enquire",
  description: "Enquire about a work by Vinggz. Messages open directly in WhatsApp.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const [contact, artworks] = await Promise.all([getSiteContent("contact"), getArtworks()]);

  return (
    <Container size="wide" className="grid gap-20 pt-40 sm:pt-48 lg:grid-cols-[1fr_1.2fr] lg:gap-28">
      <div className="flex flex-col gap-12">
        <SectionTitle as="h1" label="Enquire" title="Enquire about" accent="a work">
          The quickest way to reach the studio is WhatsApp. Ask about a piece, a viewing or a commission.
        </SectionTitle>

        <Reveal delay={0.04}>
          <EnquireButton label="Open WhatsApp" variant="solid-silver" size="lg" showIcon className="w-full sm:w-auto" />
        </Reveal>

        {contact.email || contact.location ? (
          <Reveal delay={0.08}>
            <dl className="flex flex-col divide-y divide-gunmetal border-y border-gunmetal">
              {contact.email ? (
                <div className="flex flex-col gap-2 py-6">
                  <dt className="label text-smoke">Email</dt>
                  <dd>
                    <a href={`mailto:${contact.email}`} className="link-draw font-serif text-2xl text-moonlight">
                      {contact.email}
                    </a>
                  </dd>
                </div>
              ) : null}
              {contact.location ? (
                <div className="flex flex-col gap-2 py-6">
                  <dt className="label text-smoke">Studio</dt>
                  <dd className="font-serif text-2xl text-moonlight">{contact.location}</dd>
                </div>
              ) : null}
            </dl>
          </Reveal>
        ) : null}
      </div>

      <Reveal delay={0.04} className="border border-gunmetal bg-graphite/60 p-6 sm:p-12">
        <p className="label mb-3 text-smoke">Or write a message</p>
        <p className="mb-10 font-serif text-3xl text-moonlight">Compose your enquiry</p>
        <Divider className="mb-10" />
        <EnquiryForm artworks={artworks.map((a) => a.title)} />
      </Reveal>
    </Container>
  );
}
