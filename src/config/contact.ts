/** USA number: calls and text messages (no WhatsApp) */
export const US_PHONE_E164 = '+19454038225';
export const US_PHONE_DISPLAY = '+1 945 403 8225';

/**
 * Pakistan branch — urgent sales & estimates (WhatsApp + phone).
 * Override via NEXT_PUBLIC_WHATSAPP_PK_SALES if needed.
 */
export const PK_SALES_WHATSAPP_DIGITS =
  process.env.NEXT_PUBLIC_WHATSAPP_PK_SALES?.replace(/\D/g, '') || '923431743916';

export const PK_SALES_PHONE_E164 = '+923431743916';
export const PK_SALES_PHONE_DISPLAY = '+92 343 1743916';
