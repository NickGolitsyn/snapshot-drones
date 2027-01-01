import { z } from "zod";
import { services, SERVICE_SLUGS } from "./site-services";

export const goals = [
  "Promote my business",
  "Showcase a property or location",
  "Capture an event",
  "Document a project",
  "Inspect something",
  "Something else",
  "I’m not sure yet",
] as const;
export const formats = [
  "Photography",
  "Video",
  "Both photos and video",
  "Help me decide",
] as const;
export const budgets = [
  "£150–£299",
  "£300–£499",
  "£500–£999",
  "£1,000+",
  "I’m not sure yet",
] as const;
export const methods = ["Email", "Phone call", "WhatsApp"] as const;
const phone = z
  .string()
  .trim()
  .max(32)
  .refine(
    (s) =>
      !s ||
      (/^\+?[\d\s()-]+$/.test(s) && /^\d{7,15}$/.test(s.replace(/\D/g, ""))),
    "Enter a valid phone number.",
  );
export const locationSchema = z
  .string()
  .trim()
  .min(2, "Enter a town or postcode.")
  .max(160);
export const timingSchema = z
  .string()
  .trim()
  .min(2, "Enter your timing or choose flexible.")
  .max(120);
export const contactFields = {
  name: z
    .string()
    .trim()
    .min(2, "Enter your name.")
    .max(100)
    .regex(/^[^\r\n]+$/),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  method: z.enum(methods),
  phone: phone.default(""),
};
export const enquiryFields = {
  type: z.literal("quote"),
  website: z.string().optional(),
  service: z.enum(SERVICE_SLUGS).optional(),
  goal: z.enum(goals),
  location: locationSchema,
  format: z.enum(formats),
  timing: timingSchema,
  budget: z.enum(budgets).optional(),
  message: z.string().trim().max(3000),
  ...contactFields,
};
export function checkPhone(
  data: { method: string; phone: string },
  ctx: z.RefinementCtx,
) {
  if (data.method !== "Email" && !data.phone)
    ctx.addIssue({
      code: "custom",
      message: "Enter a number for your preferred contact method.",
      path: ["phone"],
    });
}
export const contactDetails = z.object(contactFields).superRefine(checkPhone);
export const enquirySchema = z.object(enquiryFields).superRefine(checkPhone);
export type EnquiryData = z.infer<typeof enquirySchema>;
export function projectRows(data: Partial<EnquiryData>) {
  return [
    { step: 0, label: "Goal", value: data.goal },
    {
      step: 0,
      label: "Service",
      value: data.service ? services[data.service].name : "",
    },
    { step: 1, label: "Location", value: data.location },
    { step: 2, label: "Deliverables", value: data.format },
    { step: 3, label: "Timing", value: data.timing },
    { step: 4, label: "Budget", value: data.budget },
    { step: 5, label: "Notes", value: data.message },
  ]
    .map((row) => ({ ...row, value: row.value?.trim() || "" }))
    .filter((row) => row.value);
}
