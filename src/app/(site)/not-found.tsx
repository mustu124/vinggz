import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { StaticWing } from "@/components/ui/Wing";

export default function NotFound() {
  return (
    <Container size="narrow" className="relative flex min-h-[80vh] flex-col items-center justify-center gap-8 pt-32 text-center">
      <StaticWing openness={0.4} className="pointer-events-none absolute top-1/2 left-1/2 w-[520px] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-10" />
      <p className="label text-smoke">Not found</p>
      <h1 className="font-serif text-5xl text-moonlight sm:text-6xl">
        This page has <span className="font-script text-silver">flown</span>
      </h1>
      <p className="max-w-md text-lg text-smoke">The work or page you were looking for is not here any more.</p>
      <Button href="/works" variant="ghost-line">
        View the Works
      </Button>
    </Container>
  );
}
