import express from 'express'
import Stripe from 'stripe'
import Order from '../models/Order.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

// @route   POST /api/payments/create-intent
// @desc    Create Stripe payment intent
// @access  Private
router.post('/create-intent', protect, async (req, res) => {
  try {
    const { amount, items, shippingAddress } = req.body

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount),
      currency: 'usd',
      metadata: {
        userId: req.userId,
        items: JSON.stringify(items),
      },
    })

    // Create order
    const order = await Order.create({
      userId: req.userId,
      items,
      totalAmount: amount / 100,
      shippingAddress,
      paymentMethod: 'stripe',
      paymentStatus: 'pending',
    })

    res.status(200).json({
      clientSecret: paymentIntent.client_secret,
      orderId: order._id,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// @route   POST /api/payments/webhook
// @desc    Stripe webhook for payment confirmation
// @access  Public
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature']

  try {
    const event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    )

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object
      const order = await Order.findOne({ _id: paymentIntent.metadata.orderId })

      if (order) {
        order.paymentStatus = 'completed'
        order.status = 'processing'
        await order.save()
      }
    }

    res.status(200).json({ received: true })
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

export default router
