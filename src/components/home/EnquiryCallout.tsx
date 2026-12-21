import { EnquireButton } from "@/components/EnquireButton";
import { Container } from "@/components/ui/Container";
import { Divider } from "@/components/ui/Divider";
import { Reveal } from "@/components/ui/Reveal";

export function EnquiryCallout({
  heading = "Have a question about a piece?",
  text = "Every work is original and one of a kind. Send a message and the studio will reply personally.",
}: {
  heading?: string;
  text?: string;
}) {
  return (
    <section aria-label="Enquire" className="py-20 sm:py-28">
      <Container size="wide">
        <Reveal className="relative overflow-hidden border border-gunmetal bg-graphite px-6 py-20 text-center sm:px-16 sm:py-28">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-64 w-[80%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(201,204,211,0.08),transparent)]"
          />
          <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-8">
            <Divider className="max-w-xs" />
            <h2 className="font-serif text-4xl leading-tight text-moonlight sm:text-5xl">{heading}</h2>
            <p className="max-w-lg text-lg leading-relaxed text-smoke">{text}</p>
            <EnquireButton label="Enquire on WhatsApp" variant="solid-silver" size="lg" showIcon />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
