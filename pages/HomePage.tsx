import React, { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { FormField } from '../components/FormField';
import { ImageUploader } from '../components/ImageUploader';
import { PlusIcon, TrashIcon } from '../components/icons';
import { useRoomPrices } from '../hooks/useRoomPrices';
import type { OrderItem, BookingDetails } from '../types';

interface HomePageProps {
  onGenerate: (bookingDetails: BookingDetails, baseQris: string | null, duration: number) => void;
  onNavigateToSettings: () => void;
}

const getTodayString = () => new Date().toISOString().split('T')[0];

export const HomePage: React.FC<HomePageProps> = ({ onGenerate, onNavigateToSettings }) => {
  const { prices, roomOptions, loading } = useRoomPrices();
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [totalPrice, setTotalPrice] = useState<number>(0);
  const [manualQris, setManualQris] = useState<string>('');
  const [scannedQris, setScannedQris] = useState<string | null>(null);
  const [expiration, setExpiration] = useState<number>(10);
  const [error, setError] = useState<string | null>(null);
  const [qrisError, setQrisError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && orders.length === 0) addOrder();
  }, [loading]);
  
  useEffect(() => {
    setTotalPrice(orders.reduce((sum, order) => sum + order.price, 0));
  }, [orders]);

  const addOrder = () => {
    setOrders([...orders, {
      id: Date.now().toString(), roomType: roomOptions[0],
      checkIn: '', checkOut: '', nights: 0, price: 0,
    }]);
  };
  
  const removeOrder = (id: string) => setOrders(orders.filter(order => order.id !== id));
  
  const updateOrder = (id: string, updatedFields: Partial<OrderItem>) => {
    setOrders(orders.map(order => {
      if (order.id !== id) return order;
      const newOrder = { ...order, ...updatedFields };
      if (newOrder.checkIn && newOrder.checkOut) {
        const checkInDate = new Date(newOrder.checkIn);
        const checkOutDate = new Date(newOrder.checkOut);
        if (checkOutDate > checkInDate) {
          const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 3600 * 24));
          newOrder.nights = nights;
          newOrder.price = nights * (prices[newOrder.roomType] || 0);
        } else {
          newOrder.nights = 0;
          newOrder.price = 0;
        }
      }
      return newOrder;
    }));
  };
  
  const handleQrDecode = (data: string | null, errorMessage?: string) => {
    setScannedQris(data);
    setQrisError(errorMessage || null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const validOrders = orders.filter(order => order.nights > 0);
    if (validOrders.length === 0) {
      setError("Please add at least one valid booking.");
      return;
    }
    const bookingDetails: BookingDetails = {
      orders: validOrders,
      totalPrice: validOrders.reduce((sum, order) => sum + order.price, 0),
    };
    // Priority: Scanned > Manual > Placeholder
    const baseQris = scannedQris || manualQris || null;
    onGenerate(bookingDetails, baseQris, expiration);
  };
  
  return (
    <>
      <Header title="Hotel Booking" onNavigateToSettings={onNavigateToSettings} />
      <div className="p-4 space-y-4 flex-grow overflow-y-auto">
        {loading ? <p>Loading...</p> : (
            <div className="space-y-4">
                {orders.map((order, index) => (
                    <div key={order.id} className="p-4 border rounded-xl space-y-3 relative">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-zinc-700">Room #{index + 1}</h3>
                            {orders.length > 1 && (
                                <button type="button" onClick={() => removeOrder(order.id)} className="p-2 text-zinc-400 hover:text-red-500">
                                    <TrashIcon className="h-5 w-5"/>
                                </button>
                            )}
                        </div>
                        <FormField label="Room Type" htmlFor={`roomType-${order.id}`}>
                          <select id={`roomType-${order.id}`} value={order.roomType} onChange={(e) => updateOrder(order.id, { roomType: e.target.value })} className="w-full p-3 bg-zinc-100 rounded-lg">
                            {roomOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                          </select>
                        </FormField>
                        <div className="flex space-x-2">
                            <FormField label="Check-in" htmlFor={`checkIn-${order.id}`}>
                                <input type="date" id={`checkIn-${order.id}`} value={order.checkIn} min={getTodayString()} onChange={(e) => updateOrder(order.id, { checkIn: e.target.value })} className="w-full p-3 bg-zinc-100 rounded-lg"/>
                            </FormField>
                            <FormField label="Check-out" htmlFor={`checkOut-${order.id}`}>
                                <input type="date" id={`checkOut-${order.id}`} value={order.checkOut} min={order.checkIn || getTodayString()} onChange={(e) => updateOrder(order.id, { checkOut: e.target.value })} className="w-full p-3 bg-zinc-100 rounded-lg"/>
                            </FormField>
                        </div>
                        {order.nights > 0 && <p className="text-sm text-right text-zinc-600">{order.nights} night(s): <span className="font-bold">Rp {order.price.toLocaleString('id-ID')}</span></p>}
                    </div>
                ))}
            </div>
        )}
        <button type="button" onClick={addOrder} className="w-full flex items-center justify-center p-3 bg-zinc-100 text-zinc-700 rounded-lg hover:bg-zinc-200">
            <PlusIcon className="h-5 w-5 mr-2"/> Add Another Room
        </button>

        <div className="space-y-2 pt-2">
            <h3 className="font-semibold text-zinc-800">QRIS Provider (Optional)</h3>
            <ImageUploader onQrDecode={handleQrDecode} />
            {qrisError && <p className="p-2 bg-red-100 text-red-600 text-sm rounded-lg text-center">{qrisError}</p>}
            {scannedQris && <p className="p-2 bg-green-100 text-green-700 text-sm rounded-lg truncate">Scanned: {scannedQris}</p>}
            <p className="text-center text-zinc-400 text-sm">or</p>
            <textarea value={manualQris} onChange={(e) => setManualQris(e.target.value)} rows={2} className="w-full p-3 bg-zinc-100 rounded-lg" placeholder="Paste static QRIS code here..."/>
        </div>
        
        {error && <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}

      </div>
      <div className="p-4 border-t border-zinc-100 bg-white">
        <div className="p-4 bg-blue-50 text-center rounded-xl mb-4">
            <p className="text-lg font-bold">Total Price</p>
            <p className="text-3xl font-extrabold text-blue-800">Rp {totalPrice.toLocaleString('id-ID')}</p>
        </div>
        <button onClick={handleSubmit} className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700">
            Confirm & Pay
        </button>
      </div>
    </>
  );
};