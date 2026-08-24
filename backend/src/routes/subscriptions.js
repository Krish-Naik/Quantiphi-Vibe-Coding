import express from 'express'
import prisma from '../lib/prisma.js'
import { subscriptionSchema, updateSubscriptionSchema, statusUpdateSchema } from '../lib/validations.js'
import { normalizeMonthlyCost, calculateDaysRemaining, isRenewingSoon } from '../services/subscriptionService.js'

const router = express.Router()

// GET /metrics
router.get('/metrics', async (req, res, next) => {
  try {
    const subscriptions = await prisma.subscription.findMany()
    
    let monthlyBurnMinorUnits = 0
    let upcomingRenewalsCount = 0
    const currentDate = new Date()

    for (const sub of subscriptions) {
      if (sub.status === 'ACTIVE') {
        monthlyBurnMinorUnits += normalizeMonthlyCost(sub.costMinorUnits, sub.billingCycle, sub.status)
        
        const daysRemaining = calculateDaysRemaining(sub.nextRenewalDate, currentDate)
        if (isRenewingSoon(daysRemaining)) {
          upcomingRenewalsCount += 1
        }
      }
    }

    res.json({
      monthlyBurnMinorUnits,
      upcomingRenewalsCount
    })
  } catch (error) {
    next(error)
  }
})

// GET /subscriptions
router.get('/subscriptions', async (req, res, next) => {
  try {
    const statusFilter = req.query.status
    const query = statusFilter ? { where: { status: statusFilter } } : {}
    const subscriptions = await prisma.subscription.findMany(query)
    res.json(subscriptions)
  } catch (error) {
    next(error)
  }
})

// GET /subscriptions/:id
router.get('/subscriptions/:id', async (req, res, next) => {
  try {
    const sub = await prisma.subscription.findUnique({
      where: { id: req.params.id }
    })
    if (!sub) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Subscription not found' } })
    res.json(sub)
  } catch (error) {
    next(error)
  }
})

// POST /subscriptions
router.post('/subscriptions', async (req, res, next) => {
  try {
    const data = subscriptionSchema.parse(req.body)
    const newSub = await prisma.subscription.create({
      data: {
        ...data,
        nextRenewalDate: new Date(data.nextRenewalDate)
      }
    })
    res.status(201).json(newSub)
  } catch (error) {
    next(error)
  }
})

// PATCH /subscriptions/:id
router.patch('/subscriptions/:id', async (req, res, next) => {
  try {
    const data = updateSubscriptionSchema.parse(req.body)
    
    // Convert date string if provided
    if (data.nextRenewalDate) {
      data.nextRenewalDate = new Date(data.nextRenewalDate)
    }

    const updatedSub = await prisma.subscription.update({
      where: { id: req.params.id },
      data
    })
    res.json(updatedSub)
  } catch (error) {
    // Prisma record not found error
    if (error.code === 'P2025') {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Subscription not found' } })
    }
    next(error)
  }
})

// PATCH /subscriptions/:id/status
router.patch('/subscriptions/:id/status', async (req, res, next) => {
  try {
    const { status } = statusUpdateSchema.parse(req.body)
    const updatedSub = await prisma.subscription.update({
      where: { id: req.params.id },
      data: { status }
    })
    res.json(updatedSub)
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Subscription not found' } })
    }
    next(error)
  }
})

// DELETE /subscriptions/:id
router.delete('/subscriptions/:id', async (req, res, next) => {
  try {
    await prisma.subscription.delete({
      where: { id: req.params.id }
    })
    res.status(204).send()
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Subscription not found' } })
    }
    next(error)
  }
})

export default router
