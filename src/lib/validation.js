import { z } from "zod";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const PHONE_RE = /^[+()\d\s-]{7,20}$/;

const requiredText = (label, min = 1) =>
  z
    .string()
    .trim()
    .min(min, min > 1 ? `${label} трябва да е поне ${min} символа.` : `${label} е задължително поле.`);

export const emailSchema = z.string().trim().min(1, "Имейлът е задължителен.").regex(EMAIL_RE, "Въведете валиден имейл адрес.");

export const phoneSchema = z
  .string()
  .trim()
  .min(1, "Телефонът е задължителен.")
  .regex(PHONE_RE, "Въведете валиден телефонен номер.");

export const passwordSchema = z
  .string()
  .min(8, "Паролата трябва да е поне 8 символа.")
  .regex(/\d/, "Паролата трябва да съдържа поне една цифра.");

const currentYear = new Date().getFullYear();

export const requestSchema = z.object({
  customer_name: requiredText("Име и фамилия", 2),
  phone: phoneSchema,
  car_brand: requiredText("Марката", 2),
  car_model: requiredText("Моделът", 1),
  manufacturing_year: z
    .string()
    .trim()
    .min(1, "Годината е задължителна.")
    .refine((v) => /^\d{4}$/.test(v), "Въведете валидна година (4 цифри).")
    .refine((v) => Number(v) >= 1950 && Number(v) <= currentYear + 1, `Годината трябва да е между 1950 и ${currentYear + 1}.`),
  service_id: z.string().min(1, "Изберете вид услуга."),
  quantity: z
    .string()
    .optional()
    .default("1")
    .refine((v) => !v || (/^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= 50), "Броят трябва да е между 1 и 50."),
  material: z.string().optional().default(""),
  description: z.string().optional().default(""),
  appointment_date: z.string().optional().default(""),
  image_url: z.string().optional().default(""),
});

export const profileSchema = z.object({
  full_name: requiredText("Името", 2),
  phone: phoneSchema,
  avatar_url: z.string().optional().default(""),
});

export const serviceSchema = z.object({
  name: requiredText("Името на услугата", 2),
  short_description: z.string().optional().default(""),
  description: z.string().optional().default(""),
  materials: z.string().optional().default(""),
  estimated_duration: z.string().optional().default(""),
  starting_price: z
    .string()
    .optional()
    .default("")
    .refine((v) => !v || (!Number.isNaN(Number(v)) && Number(v) >= 0), "Въведете валидна цена."),
  unit_label: z.string().optional().default(""),
  image_url: z.string().optional().default(""),
  is_active: z.boolean().default(true),
});

export const projectSchema = z.object({
  car_brand: requiredText("Марката", 2),
  car_model: requiredText("Моделът", 1),
  manufacturing_year: z
    .string()
    .optional()
    .default("")
    .refine((v) => !v || /^\d{4}$/.test(v), "Въведете валидна година."),
  service_type: z.string().optional().default(""),
  material: z.string().optional().default(""),
  description: z.string().optional().default(""),
  completed_at: z.string().optional().default(""),
  before_image_url: z.string().optional().default(""),
  after_image_url: z.string().optional().default(""),
});