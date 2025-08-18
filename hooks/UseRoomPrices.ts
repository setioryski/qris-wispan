import { useState, useEffect } from 'react';

// Define the default prices as a fallback
const DEFAULT_PRICES: Record<string, number> = {
  'Standard Room': 250000,
  'Deluxe Room': 300000,
  'Standard Room + Extra Bed': 300000,
  'Deluxe Room + Extra Bed': 350000,
};

export const useRoomPrices = () => {
  const [prices, setPrices] = useState<Record<string, number>>(DEFAULT_PRICES);
  const [loading, setLoading] = useState(true);

  // Load prices from localStorage on initial render
  useEffect(() => {
    try {
      const storedPrices = localStorage.getItem('roomPrices');
      if (storedPrices) {
        setPrices(JSON.parse(storedPrices));
      }
    } catch (error) {
      console.error("Failed to load prices from localStorage", error);
      // If parsing fails, fall back to default prices
      setPrices(DEFAULT_PRICES);
    } finally {
      setLoading(false);
    }
  }, []);

  // Function to save updated prices to state and localStorage
  const updatePrices = (newPrices: Record<string, number>) => {
    setPrices(newPrices);
    try {
      localStorage.setItem('roomPrices', JSON.stringify(newPrices));
    } catch (error) {
      console.error("Failed to save prices to localStorage", error);
    }
  };

  return { prices, updatePrices, loading, roomOptions: Object.keys(prices) };
};