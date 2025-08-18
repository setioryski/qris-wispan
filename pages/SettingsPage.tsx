import React, { useState, useEffect } from 'react';
import { Header } from '../components/Header';
import { FormField } from '../components/FormField';
import { useRoomPrices } from '../hooks/useRoomPrices';

interface SettingsPageProps {
  onBack: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onBack }) => {
  const { prices, updatePrices, loading } = useRoomPrices();
  const [localPrices, setLocalPrices] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!loading) {
      // Initialize local state with string versions of the prices
      const stringPrices = Object.entries(prices).reduce((acc, [key, value]) => {
        acc[key] = String(value);
        return acc;
      }, {} as Record<string, string>);
      setLocalPrices(stringPrices);
    }
  }, [loading, prices]);

  const handleChange = (roomType: string, value: string) => {
    setLocalPrices(prev => ({ ...prev, [roomType]: value }));
  };

  const handleSave = () => {
    // Convert string prices back to numbers
    const numericPrices = Object.entries(localPrices).reduce((acc, [key, value]) => {
      acc[key] = Number(value) || 0; // Default to 0 if input is invalid
      return acc;
    }, {} as Record<string, number>);
    
    updatePrices(numericPrices);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000); // Show "Saved!" message for 2 seconds
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <Header title="Room Price Settings" onBack={onBack} />
      <div className="p-6 space-y-5">
        <h2 className="text-xl font-bold text-zinc-800">Manage Room Prices</h2>
        <p className="text-sm text-zinc-500">
          Enter the price per night for each room type. Changes will be saved for future bookings.
        </p>

        {Object.keys(prices).map(roomType => (
          <FormField key={roomType} label={roomType} htmlFor={roomType}>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-zinc-500">Rp</span>
              <input
                type="number"
                id={roomType}
                name={roomType}
                value={localPrices[roomType] || ''}
                onChange={(e) => handleChange(roomType, e.target.value)}
                placeholder="0"
                min="0"
                className="w-full p-4 pl-10 bg-zinc-100 rounded-xl placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </FormField>
        ))}

        <div className="pt-4">
          <button
            onClick={handleSave}
            className="w-full bg-blue-600 text-white font-bold py-4 px-4 rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-300"
          >
            {saved ? 'Prices Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>
    </>
  );
};