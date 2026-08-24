import { z } from 'zod'

export const subscriptionSchema = z.object({
  serviceName: z.string().min(1, 'Service name is required').max(100, 'Service name must be at most 100 characters').trim(),
  costMinorUnits: z.number().int().positive('Cost must be a positive number').max(100000000, 'Cost is too high'),
  billingCycle: z.enum(['MONTHLY', 'YEARLY']),
  nextRenewalDate: z.string().refine((dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    return date >= today;
  }, {
    message: 'Next renewal date cannot be in the past'
  })
})

export const updateSubscriptionSchema = subscriptionSchema.partial()

export const statusUpdateSchema = z.object({
  status: z.enum(['ACTIVE', 'PAUSED'])
})
