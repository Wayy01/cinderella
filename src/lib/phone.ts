/** Returns an E.164 number, assuming Italy when no country prefix is given, or null if it can't be one. */
export function normalizePhone(input: string): string | null {
  let value = input.replace(/[\s().\-/]/g, "");
  if (value.startsWith("00")) value = `+${value.slice(2)}`;
  if (!value.startsWith("+")) value = `+39${value}`;
  return /^\+\d{8,15}$/.test(value) ? value : null;
}

export function formatPhone(e164: string): string {
  if (e164.startsWith("+39")) {
    const rest = e164.slice(3);
    // Italian mobiles read naturally as 3-3-4; landlines keep their variable prefix intact.
    return rest.startsWith("3") && rest.length >= 9
      ? `+39 ${rest.slice(0, 3)} ${rest.slice(3, 6)} ${rest.slice(6)}`
      : `+39 ${rest}`;
  }
  return e164;
}

export function whatsappUrl(e164: string, message?: string): string {
  const url = `https://wa.me/${e164.replace("+", "")}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}
