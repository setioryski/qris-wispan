import React, { useState, useEffect } from 'react';

interface CountdownTimerProps {
    expirationTimestamp: number;
    initialDurationInSeconds: number;
    onExpire: () => void;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ expirationTimestamp, initialDurationInSeconds, onExpire }) => {
    const [timeLeft, setTimeLeft] = useState(initialDurationInSeconds);

    useEffect(() => {
        const calculateTimeLeft = () => {
            const now = Date.now();
            const remaining = Math.max(0, Math.round((expirationTimestamp - now) / 1000));
            setTimeLeft(remaining);
            if (remaining <= 0) {
                onExpire();
            }
        };

        calculateTimeLeft();
        const intervalId = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(intervalId);
    }, [expirationTimestamp, onExpire]);

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const progress = Math.max(0, timeLeft / initialDurationInSeconds);
    const strokeDashoffset = circumference * (1 - progress);

    return (
        <div className="relative w-24 h-24 my-4 flex flex-col items-center justify-center">
            <svg className="absolute w-full h-full" viewBox="0 0 80 80">
                <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke="#E5E7EB" // zinc-200
                    strokeWidth="8"
                />
                <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke={timeLeft > 60 ? "#2563EB" : "#F97316" } // blue-600 or orange-500
                    strokeWidth="8"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    transform="rotate(-90 40 40)"
                    style={{ transition: 'stroke-dashoffset 0.5s linear, stroke 0.5s linear' }}
                />
            </svg>
            <div className="z-10 text-center">
                <span className="text-3xl font-bold text-zinc-800 tracking-tight">
                    {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                </span>
            </div>
        </div>
    );
};