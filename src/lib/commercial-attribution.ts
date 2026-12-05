import { z } from "zod";
import { visitSource } from "./visit-source";

const attributionSchema = z.object({
  referrer: z.string().max(250),
  source: z.string().max(80),
  campaign: z.string().max(80),
  landing: z.string().max(200).regex(/^\/(?!\/)[a-zA-Z0-9/_.%~-]*$/),
});

export function commercialAttribution(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !value || value.length > 800) return null;
  try {
    const parsed = attributionSchema.safeParse(JSON.parse(value));
    if (!parsed.success) return null;
    const { referrer, source, campaign, landing } = parsed.data;
    return { ...visitSource(referrer, source, campaign, "https://www.tropicleta.com"), landing };
  } catch {
    return null;
  }
}
