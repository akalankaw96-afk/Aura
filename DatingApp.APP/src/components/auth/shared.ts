import { formatMobile } from "@/components/ui/PhoneField";

/**
 * Any stored Sri Lankan mobile → "+94 77 123 4567".
 * Works for "771234567", "0771234567", "94771234567" and "+94771234567" (the session keeps the "+94…" form —
 * before, that showed only "+94"). Numbers from other countries ("+44…") are shown as stored.
 */
export const formatPhone = (raw: string) => {
  const value = raw.trim();
  const digits = value.replace(/\D/g, "");
  if (value.startsWith("+") && !digits.startsWith("94")) return value;
  const local = digits.replace(/^94(?=\d{9}$)/, "").replace(/^0(?=\d{9}$)/, "");
  return local ? `+94 ${formatMobile(local)}` : value;
};
