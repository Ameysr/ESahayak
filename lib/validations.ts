import { z } from 'zod';

export const BuyerFormSchema = z.object({
  fullName: z.string().min(2).max(80),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().regex(/^[0-9]{10,15}$/),
  city: z.enum(['Chandigarh', 'Mohali', 'Zirakpur', 'Panchkula', 'Other']),
  propertyType: z.enum(['Apartment', 'Villa', 'Plot', 'Office', 'Retail']),
  bhk: z.enum(['Studio', 'One', 'Two', 'Three', 'Four']).optional(),
  purpose: z.enum(['Buy', 'Rent']),
  budgetMin: z.number().min(0).optional(),
  budgetMax: z.number().min(0).optional(),
  timeline: z.enum(['ZeroToThree', 'ThreeToSix', 'MoreThanSix', 'Exploring']),
  source: z.enum(['Website', 'Referral', 'WalkIn', 'Call', 'Other']),
  status: z.enum(['New', 'Qualified', 'Contacted', 'Visited', 'Negotiation', 'Converted', 'Dropped']).optional(),
  notes: z.string().max(1000).optional(),
  tags: z.array(z.string()).optional(),
}).refine((data) => {
  if (data.propertyType === 'Apartment' || data.propertyType === 'Villa') {
    return data.bhk !== undefined;
  }
  return true;
}, {
  message: "BHK is required for Apartment and Villa properties",
  path: ["bhk"],
}).refine((data) => {
  if (data.budgetMin && data.budgetMax) {
    return data.budgetMax >= data.budgetMin;
  }
  return true;
}, {
  message: "Maximum budget must be greater than or equal to minimum budget",
  path: ["budgetMax"],
});

export type BuyerFormData = z.infer<typeof BuyerFormSchema>;