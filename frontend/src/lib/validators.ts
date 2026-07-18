import { z } from "zod";

export const committeeSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  admission_number: z.string().min(1, "Admission number is required"),
  department: z.string().min(1, "Select your department"),
  class: z.string().min(1, "Select your class"),
  email: z.string().email("Enter a valid email"),
  gender: z.enum(["male", "female", "other"], {
    message: "Select a gender",
  }),
  event_ids: z.array(z.string().uuid()).default([]),
  photo_url: z.string().nullable().optional(),
  processed_photo_url: z.string().nullable().optional(),
});

export type CommitteeInput = z.infer<typeof committeeSchema>;

export const participantSchema = z.object({
  name: z.string().min(2, "Enter your full name"),
  school: z.string().min(2, "Enter your school name"),
  state: z.string().min(2, "Enter your state"),
  phone: z
    .string()
    .regex(/^[0-9+\-() ]{7,15}$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  email: z.string().email("Enter a valid email"),
  gender: z.enum(["male", "female", "other"], {
    message: "Select a gender",
  }),
  event_ids: z.array(z.string().uuid()).min(1, "Pick at least one event"),
  upi_reference: z.string().optional().or(z.literal("")),
  screenshot_url: z.string().nullable().optional(),
});

export type ParticipantInput = z.infer<typeof participantSchema>;

export const contactSchema = z.object({
  name: z.string().min(2, "Enter your name"),
  email: z.string().email("Enter a valid email"),
  subject: z.string().max(120).optional().or(z.literal("")),
  message: z.string().min(10, "Tell us a little more"),
});

export type ContactInput = z.infer<typeof contactSchema>;
