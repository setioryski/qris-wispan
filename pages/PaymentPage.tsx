import React, { useEffect, useRef, useState } from 'react';
import type { PaymentData } from '../types';
import { Header } from '../components/Header';
import { CountdownTimer } from '../components/CountdownTimer';
import { QrisLogoIcon } from '../components/icons';

declare var qrcode: any;

interface PaymentPageProps {
  paymentData: PaymentData;
  onBack: () => void;
}

const formatCurrency = (amount: string) => {
  const number = parseFloat(amount);
  if (isNaN(number)) return "0,00";
  return new Intl.NumberFormat('id-ID').format(number);
};

export const PaymentPage: React.FC<PaymentPageProps> = ({ paymentData, onBack }) => {
  const qrCodeRef = useRef<HTMLDivElement>(null);
  const [isExpired, setIsExpired] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    // Check for expiration on initial load
    if (Date.now() > paymentData.expiration) {
      setIsExpired(true);
    }
  }, [paymentData.expiration]);

  useEffect(() => {
    if (paymentData.qrString && qrCodeRef.current && !isExpired) {
      qrCodeRef.current.innerHTML = '';
      try {
        const qr = qrcode(0, 'M');
        qr.addData(paymentData.qrString);
        qr.make();
        qrCodeRef.current.innerHTML = qr.createImgTag(10, 4); // Increased module size for clarity
        const img = qrCodeRef.current.querySelector('img');
        if (img) {
          img.style.width = '100%';
          img.style.height = 'auto';
          img.style.imageRendering = 'pixelated';
        }
      } catch (e) {
        console.error("Failed to render QR Code image:", e);
      }
    }
  }, [paymentData.qrString, isExpired]);

  const handleShareLink = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    });
  };

  const initialDurationInSeconds = paymentData.duration * 60;

  return (
    <div className="flex flex-col h-full">
      <Header title="QRIS Payment" onBack={onBack} />
      
      <div className="flex-grow flex flex-col items-center justify-center p-4 text-center bg-zinc-50">
        <div className="w-full max-w-xs bg-white rounded-2xl shadow-lg p-6 flex flex-col items-center">
            
            <QrisLogoIcon className="h-8 mb-4"/>

            <p className="text-sm text-zinc-500">Merchant</p>
            <h2 className="text-xl font-bold text-zinc-800 mb-2 truncate max-w-full">{paymentData.merchantName}</h2>
            
            <p className="text-sm text-zinc-500">Payment Amount</p>
            <p className="text-3xl font-extrabold text-zinc-900 mb-4">
              Rp {formatCurrency(paymentData.amount)}
            </p>

            <div className="w-full aspect-square mb-4 relative">
              <div ref={qrCodeRef} className={`w-full h-full flex items-center justify-center bg-white p-2 border border-zinc-200 rounded-lg transition-opacity duration-300 ${isExpired ? 'opacity-10' : 'opacity-100'}`}>
                {/* QR Code is injected here */}
              </div>
              {isExpired && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-lg">
                  <div className="text-center p-4">
                    <p className="text-red-600 font-bold text-xl mb-3">QR Code Expired</p>
                    <button onClick={onBack} className="px-5 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700">
                      Create New Code
                    </button>
                  </div>
                </div>
              )}
            </div>

            {!isExpired && (
              <>
                <p className="text-sm text-zinc-500">Scan before time runs out</p>
                <CountdownTimer 
                  expirationTimestamp={paymentData.expiration} 
                  initialDurationInSeconds={initialDurationInSeconds}
                  onExpire={() => setIsExpired(true)} 
                />
              </>
            )}

        </div>
      </div>
      
      <div className="p-4 border-t border-zinc-200 bg-white">
          <button
            onClick={handleShareLink}
            className="w-full bg-green-500 text-white font-bold py-3 px-4 rounded-xl hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-300"
          >
            {linkCopied ? 'Link Copied!' : 'Share Payment Link'}
          </button>
        <p className="text-zinc-400 text-xs mt-3 text-center">
          E-Wallet transactions cannot be refunded.
        </p>
      </div>
    </div>
  );
};