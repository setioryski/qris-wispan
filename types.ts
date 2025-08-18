export interface DynamicQrisFormData {
  paymentAmount: string;
  transactionFeeType: 'Persentase' | 'Rupiah';
  transactionFeeValue: string;
}

export interface PaymentData {
    qrString: string;
    amount: string;
    merchantName: string;
    expiration: number; // The expiration timestamp
    duration: number; // The initial duration in minutes
}

export interface SavedQrisItem {
  merchantName: string;
  qrisString: string;
}