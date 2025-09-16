import { BuyerFormSchema } from '@/lib/validations'

function validate(input: any) {
  return BuyerFormSchema.safeParse(input)
}

function expectTrue(name: string, cond: boolean) {
  if (!cond) throw new Error(`Failed: ${name}`)
  console.log(`Passed: ${name}`)
}

const base = {
  fullName: 'John Doe',
  phone: '1234567890',
  city: 'Chandigarh',
  propertyType: 'Plot',
  purpose: 'Buy',
  timeline: 'Exploring',
  source: 'Website',
}

expectTrue('budget valid when max >= min', validate({ ...base, budgetMin: 100, budgetMax: 200 }).success)
expectTrue('budget invalid when max < min', !validate({ ...base, budgetMin: 200, budgetMax: 100 }).success)

expectTrue('bhk required for Apartment', !validate({ ...base, propertyType: 'Apartment', bhk: undefined }).success)
expectTrue('bhk optional for Plot', validate({ ...base, propertyType: 'Plot', bhk: undefined }).success)

console.log('All budget validator tests passed')


