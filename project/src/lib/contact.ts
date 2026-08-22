export const DEFAULT_PHONE = '+49 176 80585609';
export const DEFAULT_WHATSAPP = '+49 176 80585609';

export function phoneValue(value?: string) {
  return value?.trim() || DEFAULT_PHONE;
}

export function whatsappHref(value?: string) {
  const digits = (value?.trim() || DEFAULT_WHATSAPP).replace(/[^\d]/g, '');
  return `https://wa.me/${digits}`;
}
