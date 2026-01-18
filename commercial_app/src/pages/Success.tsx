import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { CheckCircle, Package, ArrowRight } from 'lucide-react';
import { Button } from '../components/Button';

export const Success: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Get order details from navigation state
  const orderNumber = location.state?.orderNumber;
  const orderId = location.state?.orderId;

  // If no order data, redirect to home
  React.useEffect(() => {
    if (!orderNumber) {
      navigate('/');
    }
  }, [orderNumber, navigate]);

  return (
    <div className="pt-32 pb-20 min-h-screen bg-ivory-50">
      <div className="max-w-[600px] mx-auto px-6 text-center">
        
        {/* Success Icon */}
        <div className="flex justify-center mb-8 animate-in zoom-in duration-500">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="text-green-600" size={48} />
          </div>
        </div>

        {/* Title */}
        <h1 className="font-serif text-4xl text-navy-900 mb-4 animate-in fade-in duration-700">
          Order Placed Successfully!
        </h1>

        <p className="text-gray-600 mb-8 animate-in fade-in duration-900">
          Thank you for your purchase. Your order has been confirmed and will be processed shortly.
        </p>

        {/* Order Details Card */}
        <div className="bg-white rounded-lg shadow-sm p-8 mb-8 border-l-4 border-green-500 animate-in slide-in-from-bottom duration-1000">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Package className="text-green-600" size={24} />
            <h2 className="font-serif text-xl text-navy-900">Order Details</h2>
          </div>

          <div className="space-y-4 text-left">
            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <span className="text-gray-600">Order Number</span>
              <span className="font-mono font-bold text-navy-900">{orderNumber}</span>
            </div>

            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <span className="text-gray-600">Payment Status</span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                Paid
              </span>
            </div>

            <div className="flex justify-between items-center py-3">
              <span className="text-gray-600">Order Status</span>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                Confirmed
              </span>
            </div>
          </div>
        </div>

        {/* Confirmation Message */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <p className="text-blue-900 text-sm">
            📧 A confirmation email has been sent to your registered email address with order details and tracking information.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {orderId && (
            <Link to={`/orders/${orderId}`}>
              <Button variant="outline" className="w-full sm:w-auto">
                View Order Details
              </Button>
            </Link>
          )}
          
          <Link to="/orders">
            <Button variant="outline" className="w-full sm:w-auto">
              My Orders
            </Button>
          </Link>

          <Link to="/shop">
            <Button className="w-full sm:w-auto group">
              Continue Shopping
              <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>

        {/* Additional Info */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-gray-500 text-sm mb-4">
            Need help with your order?
          </p>
          <p className="text-sm">
            <Link to="/contact" className="text-gold-600 hover:text-gold-700 font-medium">
              Contact Support
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};