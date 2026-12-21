import { buttonClasses, Shimmer, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { enquiryUrl } from "@/lib/whatsapp";
import { WhatsAppGlyph } from "@/components/ui/icons";

/**
 * Opens WhatsApp with a pre-filled enquiry. With `title`, the artwork title
 * replaces {title} in NEXT_PUBLIC_WHATSAPP_DEFAULT_MESSAGE.
 */
export function EnquireButton({
  title,
  label = "Enquire Now",
  variant = "solid-silver",
  size = "md",
  showIcon = false,
  className,
}: {
  title?: string | null;
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  showIcon?: boolean;
  className?: string;
}) {
  return (
    <a
      href={enquiryUrl(title)}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClasses(variant, size, className)}
      aria-label={title ? `${label}: ${title} (opens WhatsApp in a new tab)` : `${label} (opens WhatsApp in a new tab)`}
    >
      <Shimmer variant={variant} />
      <span className="relative z-[1] inline-flex items-center gap-3">
        {showIcon ? <WhatsAppGlyph className="h-4 w-4" /> : null}
        {label}
      </span>
    </a>
  );
}
