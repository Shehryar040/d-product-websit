import { useState, useEffect } from 'react'
import { useAuth } from '../stores/authStore'
import axios from 'axios'

function Orders() {
  const { token } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/orders`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
        setOrders(response.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchOrders()
  }, [token])

  if (loading) return <div className="text-center py-20">Loading orders...</div>
  if (error) return <div className="text-center py-20 text-red-400">{error}</div>

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          No orders yet. Start shopping!
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="bg-gray-800/50 rounded-lg p-6 border border-gray-700">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-sm text-gray-400">Order ID: {order._id}</p>
                  <p className="text-sm text-gray-400">Date: {new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  order.status === 'delivered'
                    ? 'bg-green-500/20 text-green-400'
                    : order.status === 'shipped'
                    ? 'bg-blue-500/20 text-blue-400'
                    : order.status === 'processing'
                    ? 'bg-yellow-500/20 text-yellow-400'
                    : 'bg-gray-500/20 text-gray-400'
                }`}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>
              <div className="space-y-2 mb-4">
                {order.items.map((item) => (
                  <p key={item.productId} className="text-sm text-gray-300">
                    {item.quantity}x Product - ${(item.price * item.quantity).toFixed(2)}
                  </p>
                ))}
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-indigo-400">Total: ${order.totalAmount.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Orders
