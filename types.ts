// Represents a single room booking within an order
export interface OrderItem {
  id: string; // Unique ID for the item, e.g., a timestamp
  roomType: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  price: number;
}

// Contains the collection of all orders for a single transaction
export interface BookingDetails {
  orders: OrderItem[];
  totalPrice: number;
}

// For the manual QRIS upload history
export interface SavedQrisItem {
  merchantName: string;
  qrisString: string;
}

// The final data structure for the payment page, bookingDetails is now optional
export interface PaymentData {
    qrString: string;
    amount: string;
    merchantName: string;
    expiration: number; // Expiration timestamp in milliseconds
    duration: number; // Duration in minutes
    bookingDetails?: BookingDetails; // Optional property
}