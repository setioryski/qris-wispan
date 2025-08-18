import React, { useState, useEffect } from 'react';
import { HomePage } from './pages/HomePage';
import { PaymentPage } from './pages/PaymentPage';
import { SettingsPage } from './pages/SettingsPage';
import type { PaymentData, BookingDetails } from './types';

declare var qrcode: any;

// A hardcoded static QRIS string for fallback purposes.
const STATIC_QRIS_PLACEHOLDER = "00020101021126580013ID.CO.QRIS.WWW01189360091100000123450215ID12345678912340303UKE51450014ID.CO.GPN.WWW021500000000000000000303UKE5204580253033605802ID5913My Hotel Bali6004Bali62070701A6304C9A2";

const crc16 = (str: string): string => {
  let crc = 0xFFFF;
  for (let c = 0; c < str.length; c++) {
    crc ^= str.charCodeAt(c) << 8;
    for (let i = 0; i < 8; i++) {
      if (crc & 0x8000) crc = (crc << 1) ^ 0x1021;
      else crc = crc << 1;
    }
  }
  return (crc & 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
};

const parseMerchantName = (qrisData: string): string => {
    const tagIndex = qrisData.indexOf('59');
    if (tagIndex === -1) return 'Merchant';
    try {
        const length = parseInt(qrisData.substring(tagIndex + 2, tagIndex + 4), 10);
        return qrisData.substring(tagIndex + 4, tagIndex + 4 + length).trim() || 'Merchant';
    } catch (e) { return 'Merchant'; }
};

const generateDynamicQris = (staticQris: string, amount: string): string => {
  if (staticQris.length < 4) throw new Error('Invalid static QRIS data.');
  const qrisWithoutCrc = staticQris.slice(0, -4);
  const dynamicIndicator = qrisWithoutCrc.replace("010211", "010212");
  const parts = dynamicIndicator.split("5802ID");
  if (parts.length !== 2) throw new Error("QRIS data is not in the expected format.");
  const amountStr = String(parseInt(amount, 10));
  const amountTag = `54${String(amountStr.length).padStart(2, '0')}${amountStr}`;
  const payload = `${parts[0]}${amountTag}5802ID${parts[1]}`;
  return payload + crc16(payload);
};

type Route = 'home' | 'payment' | 'settings';

const App: React.FC = () => {
  const [route, setRoute] = useState<Route>('home');
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);

  const navigate = (newRoute: Route) => {
    const hash = newRoute === 'home' ? '' : `#/${newRoute}`;
    window.location.hash = hash;
  };
  
  useEffect(() => {
    const handleUrl = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#/pay/')) {
        try {
          const data = JSON.parse(atob(hash.substring(6)));
          if (data.qrString && data.bookingDetails) {
            setPaymentData(data);
            setRoute('payment');
          }
        } catch (error) { navigate('home'); }
      } else if (hash === '#/settings') {
        setRoute('settings');
      } else {
        setRoute('home');
      }
    };
    handleUrl();
    window.addEventListener('hashchange', handleUrl);
    return () => window.removeEventListener('hashchange', handleUrl);
  }, []);

  const handleGenerate = (bookingDetails: BookingDetails, manualQris: string | null, duration: number) => {
    const baseQris = manualQris || STATIC_QRIS_PLACEHOLDER;
    const qrString = generateDynamicQris(baseQris, String(bookingDetails.totalPrice));
    const merchantName = parseMerchantName(baseQris);
    
    const newPaymentData: PaymentData = { 
        qrString, 
        amount: String(bookingDetails.totalPrice), 
        merchantName, 
        expiration: Date.now() + duration * 60000,
        duration,
        bookingDetails,
    };
    
    setPaymentData(newPaymentData);
    window.location.hash = `#/pay/${btoa(JSON.stringify(newPaymentData))}`;
  };

  const renderContent = () => {
    switch(route) {
        case 'payment':
            return paymentData ? <PaymentPage paymentData={paymentData} onBack={() => navigate('home')} /> : null;
        case 'settings':
            return <SettingsPage onBack={() => navigate('home')} />;
        case 'home':
        default:
            return <HomePage onGenerate={handleGenerate} onNavigateToSettings={() => navigate('settings')} />;
    }
  };

  return (
    <div className="min-h-screen font-sans bg-zinc-50 sm:flex sm:items-center sm:justify-center sm:p-4">
      <div className="w-full h-screen bg-white sm:h-auto sm:max-w-sm sm:rounded-3xl sm:shadow-lg sm:overflow-hidden flex flex-col">
        <main className="flex-grow flex flex-col overflow-y-auto">
            {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;