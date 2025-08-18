import React, { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { ImageUploader } from '../components/ImageUploader';
import { ChevronDownIcon, TrashIcon } from '../components/icons';
import type { DynamicQrisFormData, SavedQrisItem } from '../types';

const MAX_SAVED_QRIS = 5;

interface HomePageProps {
  onGenerate: (
    staticQris: string,
    amount: string,
    feeType: 'Persentase' | 'Rupiah',
    feeValue: string,
    expiration: number
  ) => void;
  parseMerchantName: (qrisData: string) => string;
}

export const HomePage: React.FC<HomePageProps> = ({ onGenerate, parseMerchantName }) => {
  const [formData, setFormData] = useState<DynamicQrisFormData>({
    paymentAmount: '',
    transactionFeeType: 'Persentase',
    transactionFeeValue: '',
  });
  const [staticQrisData, setStaticQrisData] = useState<string | null>(null);
  const [expiration, setExpiration] = useState<number>(2);
  const [error, setError] = useState<string | null>(null);
  const [savedQris, setSavedQris] = useState<SavedQrisItem[]>([]);

  useEffect(() => {
    try {
        const storedQris = localStorage.getItem('qrisHistory');
        if (storedQris) setSavedQris(JSON.parse(storedQris));
    } catch (e) {
        console.error("Failed to load QRIS history", e);
    }
  }, []);

  const updateSavedQris = (newHistory: SavedQrisItem[]) => {
      setSavedQris(newHistory);
      localStorage.setItem('qrisHistory', JSON.stringify(newHistory));
  };
  
  const handleQrDecode = (data: string | null, errorMessage?: string) => {
    setStaticQrisData(data);
    setError(errorMessage && !data ? errorMessage : null);
    
    if (data && !savedQris.some(item => item.qrisString === data)) {
        const merchantName = parseMerchantName(data);
        const newItem: SavedQrisItem = { merchantName, qrisString: data };
        const newHistory = [newItem, ...savedQris].slice(0, MAX_SAVED_QRIS);
        updateSavedQris(newHistory);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!staticQrisData) {
      setError("Please upload or select a valid static QRIS code first.");
      return;
    }
    if (!formData.paymentAmount || parseFloat(formData.paymentAmount) <= 0) {
      setError("Please enter a valid payment amount.");
      return;
    }
    try {
      onGenerate(
        staticQrisData,
        formData.paymentAmount,
        formData.transactionFeeType,
        formData.transactionFeeValue,
        expiration
      );
    } catch (err: any) {
      setError(err.message || 'Failed to generate QRIS code.');
    }
  };

  return (
    <>
      <Header title="QRIS Dynamic Generator" />
      <main className="p-4 md:p-6 space-y-6">
        <div className="bg-white/60 backdrop-blur-lg p-6 rounded-2xl shadow-lg border border-white/50">
          <div className="text-center mb-6">
            <h2 className="text-lg font-semibold text-gray-800">Upload or Select QRIS</h2>
            <p className="text-sm text-gray-500">Start by providing a static QRIS code.</p>
          </div>
          <ImageUploader onQrDecode={handleQrDecode} />
          
          {error && <p className="mt-4 text-center p-3 rounded-lg bg-red-100 text-red-800 text-sm font-semibold">{error}</p>}
          
          {savedQris.length > 0 && (
            <div className="mt-6 space-y-2">
              {savedQris.map((item) => (
                <div key={item.qrisString} className={`flex items-center justify-between p-3 rounded-lg transition-all duration-300 ${ staticQrisData === item.qrisString ? 'bg-indigo-100 ring-2 ring-indigo-400' : 'bg-gray-100 hover:bg-gray-200' }`}>
                  <span className="text-sm font-medium text-gray-700 truncate pr-2 flex-1">{item.merchantName}</span>
                  <div className="flex items-center space-x-2">
                    <button type="button" onClick={() => setStaticQrisData(item.qrisString)} className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-500 rounded-md hover:bg-indigo-600">Use</button>
                    <button type="button" onClick={() => updateSavedQris(savedQris.filter(i => i.qrisString !== item.qrisString))} className="p-2 text-gray-500 hover:text-red-500 rounded-full transition-colors"><TrashIcon className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white/60 backdrop-blur-lg p-6 rounded-2xl shadow-lg border border-white/50">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="paymentAmount" className="block mb-2 font-semibold text-gray-700">Jumlah Pembayaran</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">Rp</span>
                <input id="paymentAmount" type="number" name="paymentAmount" value={formData.paymentAmount} onChange={handleChange} placeholder="0" required className="w-full pl-9 p-3 border border-gray-200 rounded-lg bg-white/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" min="0"/>
              </div>
            </div>
          
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="transactionFeeType" className="block mb-2 font-semibold text-gray-700">Tipe Fee</label>
                <select id="transactionFeeType" name="transactionFeeType" value={formData.transactionFeeType} onChange={handleChange} className="w-full p-3 border border-gray-200 rounded-lg bg-white/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition">
                  <option>Persentase</option>
                  <option>Rupiah</option>
                </select>
              </div>
              <div>
                <label htmlFor="transactionFeeValue" className="block mb-2 font-semibold text-gray-700">Nilai Fee</label>
                <input id="transactionFeeValue" type="number" name="transactionFeeValue" value={formData.transactionFeeValue} onChange={handleChange} placeholder="0" className="w-full p-3 border border-gray-200 rounded-lg bg-white/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" min="0" step="any"/>
              </div>
            </div>

            <div>
              <label htmlFor="expiration" className="block mb-2 font-semibold text-gray-700">Masa Berlaku (menit)</label>
              <input id="expiration" type="number" value={expiration} onChange={(e) => setExpiration(parseInt(e.target.value, 10))} min="1" className="w-full p-3 border border-gray-200 rounded-lg bg-white/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"/>
            </div>
          
            <div className="pt-2">
              <button type="submit" className="w-full bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-bold py-3 px-4 rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 transform hover:scale-105 shadow-lg">
                Generate Dynamic QRIS
              </button>
            </div>
          </form>
        </div>
      </main>
    </>
  );
};