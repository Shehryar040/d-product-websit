import express from 'express'
import Order from '../models/Order.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// @route   GET /api/orders
// @desc    Get user's orders
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.status(200).json(orders)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// @route   POST /api/orders
// @desc    Create order
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { items, totalAmount, shippingAddress } = req.body

    const order = await Order.create({
      userId: req.userId,
      items,
      totalAmount,
      shippingAddress,
      status: 'pending',
      paymentStatus: 'pending',
    })

    res.status(201).json(order)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)

    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }

    if (order.userId !== req.userId) {
      return res.status(403).json({ message: 'Not authorized' })
    }

    res.status(200).json(order)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router
