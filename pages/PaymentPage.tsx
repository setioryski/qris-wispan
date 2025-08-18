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
    if (paymentData.qrString && qrCodeRef.current && !isExpired) {
      qrCodeRef.current.innerHTML = '';
      try {
        const qr = qrcode(0, 'M');
        qr.addData(paymentData.qrString);
        qr.make();
        qrCodeRef.current.innerHTML = qr.createImgTag(8, 0); // module size, no margin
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

  useEffect(() => {
    const checkExpiration = () => {
      if (Date.now() > paymentData.expiration) {
        setIsExpired(true);
      }
    };
    checkExpiration();
    const interval = setInterval(checkExpiration, 1000);
    return () => clearInterval(interval);
  }, [paymentData.expiration]);

  const handleShareLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    });
  };

  return (
    <>
      <Header title="Payment" onBack={onBack} />
      <main className="p-4 md:p-6">
        <div className="bg-white/60 backdrop-blur-lg rounded-2xl shadow-lg border border-white/50 overflow-hidden">
          <div className="p-6 text-center">
             <QrisLogoIcon className="mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 truncate">{paymentData.merchantName}</h2>
            <p className="text-sm text-gray-500">Total Pembayaran</p>
            <p className="text-4xl font-bold text-indigo-600 my-2">
              Rp {formatCurrency(paymentData.amount)}
            </p>
          </div>

          <div className="relative p-6 bg-white">
            <div ref={qrCodeRef} className={`w-full max-w-sm mx-auto transition-opacity duration-300 ${isExpired ? 'opacity-10' : ''}`}>
              {/* QR Code is injected here */}
            </div>
            {isExpired && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/80">
                <div className="text-center">
                  <p className="text-red-600 font-bold text-xl mb-2">QR Expired</p>
                  <button onClick={onBack} className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700">
                    Create New
                  </button>
                </div>
              </div>
            )}
          </div>
          
          <div className="p-6 text-center border-t-2 border-dashed border-gray-200">
             {!isExpired && <CountdownTimer expirationTimestamp={paymentData.expiration} onExpire={() => setIsExpired(true)} />}
            
            <button
              onClick={handleShareLink}
              disabled={isExpired}
              className="w-full mt-4 bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed shadow-lg"
            >
              {linkCopied ? 'Link Copied!' : 'Share Payment Link'}
            </button>
          </div>
        </div>
      </main>
    </>
  );
};