// src/api/orders.ts
import client from './client';

export interface ShippingAddress {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  country?: string;
}

export interface CreateOrderRequest {
  shipping_address: ShippingAddress;
  payment_method: 'razorpay' | 'cod';
  notes?: string;
}

export interface RazorpayDetails {
  order_id: string;
  amount: number;
  currency: string;
  key: string;
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  data: {
    order: {
      _id: string;
      order_number: string;
      total: number;
      payment_status: string;
      order_status: string;
      items: number;
    };
    razorpay?: RazorpayDetails;
  };
}

export interface VerifyPaymentRequest {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface VerifyPaymentResponse {
  success: boolean;
  message: string;
  data: {
    order: {
      _id: string;
      order_number: string;
      payment_status: string;
      order_status: string;
      total: number;
    };
  };
}

export const ordersApi = {
  // Create order from cart
  createOrder: async (orderData: CreateOrderRequest): Promise<CreateOrderResponse> => {
    const response = await client.post<CreateOrderResponse>('/customer/orders', orderData);
    return response.data;
  },

  // Verify Razorpay payment
  verifyPayment: async (
    orderId: string,
    paymentData: VerifyPaymentRequest
  ): Promise<VerifyPaymentResponse> => {
    const response = await client.post<VerifyPaymentResponse>(
      `/customer/orders/${orderId}/verify-payment`,
      paymentData
    );
    return response.data;
  },

  // Get user's orders
  getOrders: async (page = 1, limit = 10) => {
    const response = await client.get('/customer/orders', {
      params: { page, limit },
    });
    return response.data;
  },

  // Get order by ID
  getOrderById: async (orderId: string) => {
    const response = await client.get(`/customer/orders/${orderId}`);
    return response.data;
  },
};
