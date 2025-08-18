export interface DynamicQrisFormData {
  paymentAmount: string;
  transactionFeeType: 'Persentase' | 'Rupiah';
  transactionFeeValue: string;
}

export interface PaymentData {
    qrString: string;
    amount: string;
    merchantName: string;
    expiration: number;
    // Added for the new booking feature context
    orderId?: string; 
    duration?: number;
}

export interface SavedQrisItem {
  merchantName: string;
  qrisString: string;
}

// Added this new interface for the booking page
export interface BookingData {
  fullName: string;
  checkin: string;
  checkout: string;
  rooms: {
    standard: number;
    deluxe: number;
    familyStandard: number;
    familyDeluxe: number;
  };
  nights: number;
  totalPrice: number;
  merchantName: string;
}