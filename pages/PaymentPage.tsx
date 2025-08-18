import React, { useEffect, useRef, useState } from 'react';
import type { PaymentData } from '../types';
import { Header } from '../components/Header';
import { CountdownTimer } from '../components/CountdownTimer';
import { QrisLogoIcon } from '../components/icons';

declare var qrcode: any;

const formatCurrency = (amount: number | string) => {
  const number = parseFloat(String(amount));
  return new Intl.NumberFormat('id-ID').format(isNaN(number) ? 0 : number);
};

const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const PaymentPage: React.FC<{ paymentData: PaymentData; onBack: () => void; }> = ({ paymentData, onBack }) => {
  const qrCodeRef = useRef<HTMLDivElement>(null);
  const [isExpired, setIsExpired] = useState(Date.now() > paymentData.expiration);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    if (!isExpired && paymentData.qrString && qrCodeRef.current) {
      qrCodeRef.current.innerHTML = '';
      try {
        const qr = qrcode(0, 'M');
        qr.addData(paymentData.qrString);
        qr.make();
        qrCodeRef.current.innerHTML = qr.createImgTag(8, 2);
        const img = qrCodeRef.current.querySelector('img');
        if (img) {
          img.style.width = '100%';
          img.style.height = 'auto';
          img.style.imageRendering = 'pixelated';
        }
      } catch (e) { console.error("QR Code render failed:", e); }
    }
  }, [paymentData.qrString, isExpired]);

  const handleShareLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    });
  };

  return (
    <div className="flex flex-col h-full">
      <Header title="Confirm Payment" onBack={onBack} />
      <div className="flex-grow p-4 text-center bg-zinc-50 overflow-y-auto">
        <div className="w-full max-w-sm mx-auto bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center">
          <QrisLogoIcon className="h-8 mb-4"/>
          <h2 className="text-xl font-bold text-zinc-800 mb-1">{paymentData.merchantName}</h2>
          <div className="w-full aspect-square my-4 relative">
            <div ref={qrCodeRef} className={`transition-opacity duration-300 ${isExpired ? 'opacity-10' : ''}`}></div>
            {isExpired && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80">
                <p className="font-bold text-red-600 text-xl mb-3">QR Expired</p>
                <button onClick={onBack} className="px-5 py-2 bg-blue-600 text-white rounded-lg">Go Back</button>
              </div>
            )}
          </div>
          {!isExpired && (
            <CountdownTimer 
              expirationTimestamp={paymentData.expiration} 
              initialDurationInSeconds={paymentData.duration * 60}
              onExpire={() => setIsExpired(true)} 
            />
          )}
          
          {/* Conditionally render booking details */}
          {paymentData.bookingDetails ? (
            <div className="w-full text-left bg-zinc-50 p-4 rounded-lg border">
              <h3 className="font-bold text-zinc-800 mb-3">Booking Summary</h3>
              <div className="space-y-3 text-sm">
                {paymentData.bookingDetails.orders.map(order => (
                  <div key={order.id} className="pb-2 border-b last:border-b-0">
                    <div className="flex justify-between font-semibold">
                      <span>{order.roomType}</span>
                      <span>Rp {formatCurrency(order.price)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-500">
                      <span>{formatDate(order.checkIn)} - {formatDate(order.checkOut)}</span>
                      <span>{order.nights} night(s)</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-bold text-lg mt-3 pt-2 border-t">
                <span>Total Payment</span>
                <span className="text-blue-600">Rp {formatCurrency(paymentData.amount)}</span>
              </div>
            </div>
          ) : (
            <div className="w-full text-center bg-zinc-50 p-4 rounded-lg border">
                <p className="text-zinc-500">Total Payment</p>
                <p className="font-bold text-2xl text-blue-600">Rp {formatCurrency(paymentData.amount)}</p>
            </div>
          )}

        </div>
      </div>
      <div className="p-4 border-t bg-white">
        <button onClick={handleShareLink} disabled={isExpired} className="w-full bg-green-500 text-white font-bold py-3 rounded-xl disabled:bg-zinc-400">
          {linkCopied ? 'Link Copied!' : 'Share Payment Link'}
        </button>
      </div>
    </div>
  );
};