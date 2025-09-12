import z from "zod";

export const SearchProvidersInput = z.object({
  query: z.string().optional(),
  specialty: z.string().optional(),
  locationId: z.string().optional(),
});

export const ListOpenSlotsInput = z.object({
  providerId: z.string(),
  start: z.string(),
  end: z.string(),
  locationId: z.string().optional(),
});

export const BookInput = z.object({
  patient: z.object({
    id: z.string().optional(),
    name: z.string(),
    phone: z.string().optional(),
    dob: z.string().optional(),
  }),
  providerId: z.string(),
  slotId: z.string(),
  reason: z.string().optional(),
});
