import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { BackendImage } from '../components/BackendImage';
import { Lock, AlertCircle, MapPin, Edit2, Plus, Banknote } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ordersApi, ShippingAddress } from '../api/orders';
import { useRazorpay } from '../hooks/useRazorpay';
import { useAddresses, useDefaultAddress } from '../hooks/useAddresses';
import { Address } from '../api/addressApi';

export const Checkout: React.FC = () => {
  const { cart } = useShop();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { openRazorpay } = useRazorpay();
  const { addresses } = useAddresses();
  const { defaultAddress, isLoading: loadingDefault } = useDefaultAddress();

  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [showAddressSelector, setShowAddressSelector] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');

  // Set selected address when default loads
  useEffect(() => {
    if (defaultAddress && !selectedAddress) {
      setSelectedAddress(defaultAddress);
    }
  }, [defaultAddress, selectedAddress]);

  const getPrice = (item: any) => {
    if (typeof item.price === 'object' && item.price?.final) return item.price.final;
    if (typeof item.price === 'number') return item.price;
    return 0;
  };

  const subtotal = cart.reduce((acc, item) => acc + (getPrice(item) * item.quantity), 0);
  const shipping = subtotal > 5000 ? 0 : 500;
  const total = subtotal + shipping;

  const convertToShippingAddress = (address: Address): ShippingAddress => ({
    name: address.fullName,
    phone: address.phone,
    address: `${address.addressLine1}${address.addressLine2 ? ', ' + address.addressLine2 : ''}${address.landmark ? ', Near ' + address.landmark : ''}`,
    city: address.city,
    state: address.state,
    pincode: address.pincode,
    country: 'India',
  });

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedAddress) {
      setError('Please select a delivery address');
      return;
    }

    setError(null);
    setIsProcessing(true);

    try {
      // Step 1: Create order
      const orderResponse = await ordersApi.createOrder({
        shipping_address: convertToShippingAddress(selectedAddress),
        payment_method: 'razorpay',
      });

      if (!orderResponse.success || !orderResponse.data.razorpay) {
        throw new Error('Failed to create order');
      }

      const { order, razorpay } = orderResponse.data;

      // Step 2: Open Razorpay checkout
      const razorpayOpened = await openRazorpay({
        key: razorpay.key,
        amount: razorpay.amount,
        currency: razorpay.currency,
        order_id: razorpay.order_id,
        name: 'Raiyna Jewellery',
        description: `Order #${order.order_number}`,
        prefill: {
          name: selectedAddress.fullName,
          contact: selectedAddress.phone,
        },
        theme: {
          color: '#1e293b', // navy-900
        },
        handler: async (response) => {
          try {
            // Step 3: Verify payment
            const verifyResponse = await ordersApi.verifyPayment(order._id, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verifyResponse.success) {
              // Step 4: Redirect to success page
              navigate('/success', {
                state: {
                  orderNumber: verifyResponse.data.order.order_number,
                  orderId: verifyResponse.data.order._id,
                },
              });
            } else {
              setError('Payment verification failed. Please contact support.');
              setIsProcessing(false);
            }
          } catch (err: any) {
            console.error('Payment verification error:', err);
            setError(err.response?.data?.message || 'Payment verification failed');
            setIsProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setError('Payment cancelled. Your order is still pending.');
            setIsProcessing(false);
          },
        },
      });

      if (!razorpayOpened) {
        throw new Error('Failed to load payment gateway. Please try again.');
      }
    } catch (err: any) {
      console.error('Checkout error:', err);
      setError(
        err.response?.data?.message ||
        err.message ||
        'Failed to process order. Please try again.'
      );
      setIsProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="pt-32 pb-20 min-h-screen bg-ivory-50">
        <div className="max-w-[1200px] mx-auto px-6 text-center">
          <h2 className="font-serif text-3xl text-navy-900 mb-4">Your cart is empty</h2>
          <Button onClick={() => navigate('/shop')}>Continue Shopping</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 min-h-screen bg-ivory-50 animate-in fade-in duration-500">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        
        <div className="flex items-center justify-center mb-12">
           <div className="flex items-center gap-2 text-gold-600">
             <Lock size={16} />
             <span className="uppercase text-xs font-bold tracking-widest">Secure Checkout</span>
           </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            <div className="flex-1">
              <p className="text-red-800 font-medium">Payment Error</p>
              <p className="text-red-700 text-sm mt-1">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
           {/* Forms */}
           <div className="lg:col-span-2 space-y-8">
              <form id="checkout-form" onSubmit={handlePlaceOrder}>
                {/* Section 1: Delivery Address */}
                <div className="bg-white p-8 rounded-lg shadow-sm border-l-4 border-navy-900 mb-8">
                   <div className="flex items-center justify-between mb-6">
                     <h3 className="font-serif text-xl text-navy-900">1. Delivery Address</h3>
                     <Button
                       type="button"
                       variant="outline"
                       size="sm"
                       onClick={() => navigate('/addresses')}
                       className="gap-2"
                     >
                       <Plus size={16} />
                       Add New
                     </Button>
                   </div>

                   {loadingDefault ? (
                     <div className="flex items-center justify-center py-8">
                       <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold-600"></div>
                     </div>
                   ) : !selectedAddress && addresses.length === 0 ? (
                     <div className="text-center py-8 bg-gray-50 rounded-lg">
                       <MapPin size={40} className="mx-auto text-gray-400 mb-3" />
                       <p className="text-gray-600 mb-4">No saved addresses</p>
                       <Button
                         type="button"
                         variant="gold"
                         onClick={() => navigate('/addresses')}
                         className="gap-2"
                       >
                         <Plus size={16} />
                         Add Delivery Address
                       </Button>
                     </div>
                   ) : selectedAddress ? (
                     <div>
                       {/* Selected Address Card */}
                       <div className="border-2 border-gold-500 bg-gold-50/30 rounded-lg p-5 mb-4">
                         <div className="flex items-start justify-between mb-3">
                           <div>
                             <div className="flex items-center gap-2 mb-1">
                               <h4 className="font-semibold text-navy-900">{selectedAddress.addressType}</h4>
                               {selectedAddress.isDefault && (
                                 <span className="px-2 py-0.5 bg-gold-600 text-white text-xs font-bold rounded-full uppercase">
                                   Default
                                 </span>
                               )}
                             </div>
                             <p className="font-medium text-gray-900">{selectedAddress.fullName}</p>
                           </div>
                         </div>
                         <div className="text-gray-700 space-y-1 text-sm">
                           <p>{selectedAddress.addressLine1}</p>
                           {selectedAddress.addressLine2 && <p>{selectedAddress.addressLine2}</p>}
                           {selectedAddress.landmark && (
                             <p className="text-gray-600">Landmark: {selectedAddress.landmark}</p>
                           )}
                           <p>
                             {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
                           </p>
                           <p className="font-medium pt-1">Phone: {selectedAddress.phone}</p>
                         </div>
                         {selectedAddress.deliveryInstructions && (
                           <div className="mt-3 bg-blue-50 border border-blue-200 rounded p-3">
                             <p className="text-xs font-semibold text-blue-900 mb-1">Delivery Instructions:</p>
                             <p className="text-sm text-blue-800">{selectedAddress.deliveryInstructions}</p>
                           </div>
                         )}
                       </div>

                       {/* Change Address Button */}
                       {addresses.length > 1 && (
                         <button
                           type="button"
                           onClick={() => setShowAddressSelector(!showAddressSelector)}
                           className="flex items-center gap-2 text-gold-700 font-medium text-sm hover:text-gold-800 transition-colors"
                         >
                           <Edit2 size={16} />
                           Change Address
                         </button>
                       )}

                       {/* Other Addresses Selector */}
                       {showAddressSelector && addresses.length > 1 && (
                         <div className="mt-4 space-y-3 max-h-96 overflow-y-auto">
                           {addresses
                             .filter(addr => addr._id !== selectedAddress._id)
                             .map((address) => (
                               <div
                                 key={address._id}
                                 onClick={() => {
                                   setSelectedAddress(address);
                                   setShowAddressSelector(false);
                                 }}
                                 className="border-2 border-gray-200 hover:border-gold-500 bg-white rounded-lg p-4 cursor-pointer transition-all"
                               >
                                 <div className="flex items-start justify-between mb-2">
                                   <div>
                                     <h4 className="font-semibold text-navy-900 text-sm">{address.addressType}</h4>
                                     <p className="font-medium text-gray-800 text-sm">{address.fullName}</p>
                                   </div>
                                 </div>
                                 <div className="text-gray-600 text-sm space-y-0.5">
                                   <p>
                                     {address.addressLine1}{address.addressLine2 && `, ${address.addressLine2}`}
                                   </p>
                                   <p>
                                     {address.city}, {address.state} - {address.pincode}
                                   </p>
                                 </div>
                               </div>
                             ))}
                         </div>
                       )}
                     </div>
                   ) : null}
                </div>

                {/* Section 2: Payment Method */}
                <div className="bg-white p-8 rounded-lg shadow-sm border-l-4 border-navy-900">
                   <h3 className="font-serif text-xl text-navy-900 mb-6">2. Payment Method</h3>
                   <div className="space-y-4">
                      <label className="flex items-center gap-3 p-4 border-2 border-gold-600 rounded-lg bg-gold-50 cursor-pointer">
                         <input 
                           type="radio" 
                           name="payment" 
                           value="razorpay" 
                           defaultChecked 
                           className="w-4 h-4 text-gold-600"
                         />
                         <div className="flex-1">
                            <p className="font-medium text-navy-900">Online Payment (Razorpay)</p>
                            <p className="text-sm text-gray-600">Secure payment via cards, UPI, wallets</p>
                         </div>
                         <Lock size={20} className="text-gold-600" />
                      </label>
                   </div>
                </div>
              </form>
           </div>

           {/* Order Summary */}
           <div className="lg:col-span-1">
              <div className="bg-white p-8 rounded-lg shadow-sm border-l-4 border-gold-600 sticky top-32">
                 <h3 className="font-serif text-xl text-navy-900 mb-6">Order Summary</h3>
                                  <div className="space-y-4 mb-6">
                     {cart.map((item) => (
                       <div key={item.cartId} className="flex gap-4">
                          <div className="w-16 h-16 bg-ivory-100 rounded flex-shrink-0 overflow-hidden">
                            <BackendImage
                              src={item.images?.[0]}
                              alt={item.name}
                              className="w-full h-full object-cover"
                              fallback="https://via.placeholder.com/64x64?text=No+Image"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                             <p className="font-medium text-navy-900 truncate text-sm">{item.name}</p>
                             <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                          </div>
                          <p className="font-medium text-navy-900">₹{(getPrice(item) * item.quantity).toLocaleString()}</p>
                       </div>
                     ))}
                  </div>

                 <div className="border-t border-ivory-200 pt-4 space-y-3">
                    <div className="flex justify-between text-gray-700">
                       <span>Subtotal</span>
                       <span>₹{subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-gray-700">
                       <span>Shipping</span>
                       <span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold text-navy-900 pt-3 border-t border-ivory-200">
                       <span>Total</span>
                       <span>₹{total.toLocaleString()}</span>
                    </div>
                 </div>

                 <Button
                   type="submit"
                   form="checkout-form"
                   className="w-full mt-8"
                   disabled={isProcessing || !selectedAddress}
                 >
                   {isProcessing ? 'Processing...' : 'Place Order & Pay'}
                 </Button>

                 <p className="text-xs text-gray-500 text-center mt-4">
                    Your payment information is secure and encrypted
                 </p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};