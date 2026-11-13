export const SETTING_KEYS = ["brandName", "whatsappNumber", "contactEmail", "instagramUrl", "serviceAreaText", "announcement"] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];
export type Settings = Record<SettingKey, string>;
