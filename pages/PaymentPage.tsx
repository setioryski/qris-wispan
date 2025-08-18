import React, {
  useEffect,
  useRef,
  useState
} from 'react';
import type {
  PaymentData
} from '../types';
import {
  Header
} from '../components/Header';
import {
  CountdownTimer
} from '../components/CountdownTimer';

// Make qrcode available from the global scope (window)
declare var qrcode: any;

interface PaymentPageProps {
  paymentData: PaymentData;
  onBack: () => void;
}

const formatCurrency = (amount: string) => {
  const number = parseFloat(amount);
  if (isNaN(number)) return "0.00";
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(number);
};

export const PaymentPage: React.FC<PaymentPageProps> = ({
  paymentData,
  onBack
}) => {
  const qrCodeRef = useRef<HTMLDivElement>(null);
  const [isExpired, setIsExpired] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    if (paymentData.qrString && qrCodeRef.current && !isExpired) {
      qrCodeRef.current.innerHTML = ''; // Clear previous QR code
      try {
        const qr = qrcode(0, 'M'); // type 0, error correction 'M'
        qr.addData(paymentData.qrString);
        qr.make();
        // Use a larger cell size for a higher-res base image, looks better when scaled.
        qrCodeRef.current.innerHTML = qr.createImgTag(8, 4); // (module size, margin)
        // Make the injected img responsive
        const img = qrCodeRef.current.querySelector('img');
        if (img) {
          img.style.width = '100%';
          img.style.height = 'auto';
          img.style.imageRendering = 'pixelated'; // Keep pixels sharp
        }
      } catch (e) {
        console.error("Failed to render QR Code image:", e);
      }
    }
  }, [paymentData.qrString, isExpired]);

  useEffect(() => {
    const checkExpiration = () => {
      if (paymentData.expiration && Date.now() > paymentData.expiration) {
        setIsExpired(true);
      }
    };
    const interval = setInterval(checkExpiration, 1000);
    return () => clearInterval(interval);
  }, [paymentData.expiration]);

  const handleShareLink = () => {
    const dataString = JSON.stringify(paymentData);
    const encodedData = btoa(dataString);
    const url = `${window.location.origin}${window.location.pathname}#/pay/${encodedData}`;

    navigator.clipboard.writeText(url).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000); // Reset message after 2 seconds
    });
  };

  return (
    <>
      <Header title="Qris Payment" onBack={onBack} />
      <div className="flex flex-col items-center p-4 text-center">
        <h2 className="text-2xl font-bold text-zinc-800 mb-2 truncate max-w-full px-4">{paymentData.merchantName}</h2>
        <p className="text-zinc-800 text-lg font-semibold mb-4">
          Pembayaran Rp {formatCurrency(paymentData.amount)}
        </p>

        <div className="w-[95%] aspect-square mb-4">
          <div ref={qrCodeRef} className={`w-full h-full flex items-center justify-center bg-white p-2 border border-zinc-200 rounded-lg shadow-sm ${isExpired ? 'opacity-20' : ''}`}>
            {/* QR Code is injected here */}
            {isExpired && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-red-600 font-bold text-lg">Kode QR Kedaluwarsa</p>
                  <button onClick={onBack} className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg">Buat Kode Baru</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {!isExpired && <CountdownTimer expirationTimestamp={paymentData.expiration} onExpire={() => setIsExpired(true)} />}

        <div className="w-full max-w-xs">
          <button
            onClick={handleShareLink}
            className="w-full bg-green-500 text-white font-bold py-3 px-4 rounded-xl hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-300"
          >
            {linkCopied ? 'Tautan Disalin!' : 'Bagikan Tautan'}
          </button>
        </div>

        <p className="text-zinc-400 text-xs mt-4">
          Transaksi E-Wallet tidak dapat dikembalikan
        </p>
      </div>
    </>
  );
};