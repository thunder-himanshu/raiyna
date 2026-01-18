// src/hooks/useRazorpay.ts
import { useCallback } from 'react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description?: string;
  image?: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  handler: (response: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

export const useRazorpay = () => {
  const loadRazorpayScript = useCallback((): Promise<boolean> => {
    return new Promise((resolve) => {
      // Check if already loaded
      if (window.Razorpay) {
        resolve(true);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }, []);

  const openRazorpay = useCallback(
    async (options: RazorpayOptions): Promise<boolean> => {
      const loaded = await loadRazorpayScript();
      
      if (!loaded) {
        console.error('Razorpay SDK failed to load');
        return false;
      }

      try {
        const razorpay = new window.Razorpay(options);
        razorpay.open();
        return true;
      } catch (error) {
        console.error('Failed to open Razorpay:', error);
        return false;
      }
    },
    [loadRazorpayScript]
  );

  return { openRazorpay, loadRazorpayScript };
};
