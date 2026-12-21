import { env } from "@/lib/env";

/** The pre-filled enquiry text. {title} in the env template becomes the artwork title. */
export function enquiryMessage(title?: string | null): string {
  const template = env.whatsappDefaultMessage;
  if (title && title.trim()) return template.replaceAll("{title}", title.trim());
  if (!template.includes("{title}")) return template;
  return `Hello ${env.artistName}, I would like to enquire about your work. Could you share more details?`;
}

export function whatsappUrl(message: string): string {
  const base = env.whatsappNumber ? `https://wa.me/${env.whatsappNumber}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function enquiryUrl(title?: string | null): string {
  return whatsappUrl(enquiryMessage(title));
}
