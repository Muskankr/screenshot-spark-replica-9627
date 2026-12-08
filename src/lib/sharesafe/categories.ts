import { Hash, Link2, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";

import type { Category } from "./types";

interface CategoryMeta {
  label: string;
  plural: string;
  icon: LucideIcon;
  /** Outline + tint used for region highlights on the image. */
  box: string;
  boxSelected: string;
  chip: string;
  bar: string;
  exposure: string;
  action: string;
}

export const CATEGORY_ORDER: Category[] = ["email", "phone", "url", "id", "address"];

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  email: {
    label: "Email address",
    plural: "Email addresses",
    icon: Mail,
    box: "border-cat-email",
    boxSelected: "bg-cat-email/25",
    chip: "bg-cat-email/12 text-cat-email",
    bar: "bg-cat-email",
    exposure:
      "A visible email address can be collected for spam and phishing, and is often the username for your accounts.",
    action: "Mask email addresses unless the recipient genuinely needs to contact that person.",
  },
  phone: {
    label: "Phone number",
    plural: "Phone numbers",
    icon: Phone,
    box: "border-cat-phone",
    boxSelected: "bg-cat-phone/25",
    chip: "bg-cat-phone/15 text-cat-phone",
    bar: "bg-cat-phone",
    exposure:
      "Phone numbers invite unwanted calls and messages, and are frequently used for account recovery and OTP scams.",
    action: "Mask phone numbers before posting to groups, forums or social media.",
  },
  url: {
    label: "URL",
    plural: "URLs",
    icon: Link2,
    box: "border-cat-url",
    boxSelected: "bg-cat-url/25",
    chip: "bg-cat-url/15 text-cat-url",
    bar: "bg-cat-url",
    exposure:
      "Links can reveal private pages, usernames or access tokens embedded in the address.",
    action: "Check each link for usernames, IDs or tokens. Mask any that point to private pages.",
  },
  id: {
    label: "Numeric identifier",
    plural: "Numeric identifiers",
    icon: Hash,
    box: "border-cat-id",
    boxSelected: "bg-cat-id/25",
    chip: "bg-cat-id/12 text-cat-id",
    bar: "bg-cat-id",
    exposure:
      "Long numbers are often account, card, order, student or government ID numbers that can be misused to impersonate you.",
    action: "Mask long numbers unless you are certain they are harmless.",
  },
  address: {
    label: "Address-like text",
    plural: "Address-like text",
    icon: MapPin,
    box: "border-cat-address",
    boxSelected: "bg-cat-address/25",
    chip: "bg-cat-address/15 text-cat-address",
    bar: "bg-cat-address",
    exposure:
      "A home or office address tells strangers where to find you and is hard to change once it has spread.",
    action: "Mask every line of an address, including the city and postal code.",
  },
};

export function formatConfidence(confidence: number | null): string {
  return confidence === null ? "Confidence unavailable" : `${Math.round(confidence)}% OCR confidence`;
}
