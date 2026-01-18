import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ordersApi } from '../api/orders';
import { Package, Truck, CheckCircle, ArrowLeft, Loader2, MapPin } from 'lucide-react';
import { Button } from '../components/Button';

export const OrderDetails: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ['order', orderId],
    queryFn: async () => {
      if (!orderId) throw new Error('Order ID required');
      const response = await ordersApi.getOrderById(orderId);
      return response.data;
    },
    enabled: !!orderId,
  });

  const order = data?.order;
  const payment = data?.payment;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="text-green-600" size={24} />;
      case 'shipped':
        return <Truck className="text-blue-600" size={24} />;
      default:
        return <Package className="text-gray-600" size={24} />;
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
      processing: 'bg-purple-100 text-purple-800 border-purple-200',
      shipped: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      delivered: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="pt-32 pb-20 min-h-screen bg-ivory-50 flex items-center justify-center">
        <Loader2 className="animate-spin text-gold-600" size={40} />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="pt-32 pb-20 min-h-screen bg-ivory-50">
        <div className="max-w-[1200px] mx-auto px-6 text-center">
          <h2 className="font-serif text-2xl text-navy-900 mb-4">Order not found</h2>
          <p className="text-gray-600 mb-6">The order you're looking for doesn't exist or you don't have permission to view it.</p>
          <Button onClick={() => navigate('/orders')}>View All Orders</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 min-h-screen bg-ivory-50">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        
        {/* Back Button */}
        <button
          onClick={() => navigate('/orders')}
          className="flex items-center gap-2 text-gray-600 hover:text-navy-900 mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Back to Orders</span>
        </button>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-mono text-2xl font-bold text-navy-900 mb-2">
              {order.order_number}
            </h1>
            <p className="text-gray-600">Placed on {formatDate(order.createdAt)}</p>
          </div>
          
          <div className="flex items-center gap-3">
            {getStatusIcon(order.order_status)}
            <span className={`px-4 py-2 rounded-lg text-sm font-medium border ${getStatusColor(order.order_status)}`}>
              {order.order_status.charAt(0).toUpperCase() + order.order_status.slice(1)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Order Items & Timeline */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Order Items */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="font-serif text-xl text-navy-900 mb-6">Order Items</h2>
              <div className="space-y-4">
                {order.items.map((item: any, index: number) => (
                  <div key={index} className="flex gap-4 pb-4 border-b border-gray-100 last:border-0">
                    <div className="w-20 h-20 bg-gray-100 rounded flex-shrink-0 overflow-hidden">
                      {item.product_snapshot?.images?.[0] && (
                        <img
                          src={item.product_snapshot.images[0]}
                          alt={item.product_snapshot.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-navy-900 mb-1">
                        {item.product_snapshot?.name || 'Product'}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>Qty: {item.quantity}</span>
                        <span>₹{item.price_at_order?.final?.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-navy-900">
                        ₹{((item.price_at_order?.final || 0) * item.quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Timeline */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="font-serif text-xl text-navy-900 mb-6">Order Timeline</h2>
              <div className="space-y-4">
                {order.tracking?.confirmed_at && (
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <CheckCircle size={16} className="text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-navy-900">Order Confirmed</p>
                      <p className="text-sm text-gray-600">{formatDate(order.tracking.confirmed_at)}</p>
                    </div>
                  </div>
                )}
                
                {order.tracking?.shipped_at && (
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                      <Truck size={16} className="text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-medium text-navy-900">Shipped</p>
                      <p className="text-sm text-gray-600">{formatDate(order.tracking.shipped_at)}</p>
                    </div>
                  </div>
                )}
                
                {order.tracking?.delivered_at && (
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                      <Package size={16} className="text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-navy-900">Delivered</p>
                      <p className="text-sm text-gray-600">{formatDate(order.tracking.delivered_at)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Summary & Details */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="font-serif text-xl text-navy-900 mb-6">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="text-navy-900">₹{order.pricing?.subtotal?.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="text-navy-900">
                    {order.pricing?.shipping === 0 ? 'FREE' : `₹${order.pricing?.shipping?.toLocaleString('en-IN')}`}
                  </span>
                </div>
                {order.pricing?.tax > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax</span>
                    <span className="text-navy-900">₹{order.pricing?.tax?.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between pt-3 border-t border-gray-200 text-base font-bold">
                  <span className="text-navy-900">Total</span>
                  <span className="text-navy-900">₹{order.pricing?.total?.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <MapPin size={20} className="text-gray-600" />
                <h2 className="font-serif text-lg text-navy-900">Shipping Address</h2>
              </div>
              <div className="text-sm text-gray-700 space-y-1">
                <p className="font-medium">{order.shipping_address?.name}</p>
                <p>{order.shipping_address?.address}</p>
                <p>{order.shipping_address?.city}, {order.shipping_address?.state} {order.shipping_address?.pincode}</p>
                <p>{order.shipping_address?.country}</p>
                <p className="pt-2">Phone: {order.shipping_address?.phone}</p>
              </div>
            </div>

            {/* Payment Info */}
            {payment && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="font-serif text-lg text-navy-900 mb-4">Payment Information</h2>
                <div className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Method</span>
                    <span className="text-navy-900 capitalize">{payment.gateway}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status</span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      payment.status === 'success' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {payment.status}
                    </span>
                  </div>
                  {payment.razorpay_payment_id && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment ID</span>
                      <span className="text-navy-900 font-mono text-xs">{payment.razorpay_payment_id}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
