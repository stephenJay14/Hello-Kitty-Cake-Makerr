import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Volume2, VolumeX, Sparkles, Heart } from 'lucide-react';
import { sound } from './AudioEngine';

interface PhoneContainerProps {
  children: React.ReactNode;
}

export default function PhoneContainer({ children }: PhoneContainerProps) {
  const [currentTime, setCurrentTime] = useState<string>('12:00');
  const [bgm, setBgm] = useState<boolean>(false);

  useEffect(() => {
    // Elegant simple digital clock updates
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      let minutes = now.getMinutes().toString().padStart(2, '0');
      setCurrentTime(`${hours}:${minutes}`);
    };
    updateClock();
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleBgm = () => {
    const nextState = !bgm;
    setBgm(nextState);
    sound.toggleBGM(nextState);
    sound.playTap();
  };

  return (
    <div id="android-device-root" className="min-h-screen bg-rose-50 flex flex-col items-center justify-center p-2 sm:p-6 font-sans">
      
      {/* Decorative Floating Sweet Hearts behind the phone */}
      <div className="absolute inset-0 pointer-events-none opacity-40 overflow-hidden">
        <div className="absolute top-10 left-12 w-24 h-24 bg-rose-200 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute bottom-20 right-16 w-32 h-32 bg-pink-200 rounded-full blur-2xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/3 w-16 h-16 bg-yellow-100 rounded-full blur-xl animate-bounce delay-500"></div>
      </div>

      {/* Main Physical Phone Wrapper with Cute 3D Bevel, Cat Ears, and Shadow */}
      <div 
        id="physical-device-frame"
        className="relative w-full max-w-[420px] aspect-[9/19] bg-[#ff8ca3] rounded-[48px] p-4 shadow-[0_24px_50px_-12px_rgba(255,105,135,0.4),0_0_0_12px_#ffe4e6,inset_0_4px_12px_rgba(255,255,255,0.6)] border-4 border-[#ff738e] flex flex-col shrink-0 overflow-visible transition-all duration-300 relative"
      >
        {/* Hello Kitty Cute Silhouette Ears Top Decoration */}
        <div className="absolute -top-7 left-12 w-14 h-10 bg-[#ff8ca3] border-t-4 border-l-4 border-r-4 border-[#ff738e] rounded-t-[30px] rotate-[-12deg] z-0 shadow-[-4px_-4px_0_rgba(0,0,0,0.02)]">
          <div className="w-8 h-6 bg-[#ffe4e6] rounded-t-[20px] mx-auto mt-2"></div>
        </div>
        <div className="absolute -top-7 right-12 w-14 h-10 bg-[#ff8ca3] border-t-4 border-l-4 border-r-4 border-[#ff738e] rounded-t-[30px] rotate-[12deg] z-0 shadow-[4px_-4px_0_rgba(0,0,0,0.02)]">
          <div className="w-8 h-6 bg-[#ffe4e6] rounded-t-[20px] mx-auto mt-2"></div>
        </div>

        {/* Hello Kitty Signature Big Ribbon Accessory over the left corner of device */}
        <div className="absolute -top-4 left-6 z-10 w-16 h-12 select-none filter drop-shadow-[#b91c1c_1px_1px_4px] pointer-events-none active:scale-110 cursor-pointer">
          {/* Double sweet bows */}
          <div className="absolute top-1 left-0 w-8 h-8 bg-red-500 rounded-full border-2 border-red-700 shadow-md"></div>
          <div className="absolute top-1 left-7 w-8 h-8 bg-red-500 rounded-full border-2 border-red-700 shadow-md"></div>
          <div className="absolute top-3 left-6 w-5 h-5 bg-yellow-400 rounded-full border-2 border-amber-600 shadow-md z-10"></div>
        </div>

        {/* Physical Camera & Mic Punch-Hole Bezel */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-40 h-7 bg-[#ff738e] rounded-full z-20 flex items-center justify-between px-4 shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]">
          <div className="w-3 h-3 bg-neutral-900 rounded-full border-2 border-zinc-700 shadow-inner"></div>
          <div className="w-16 h-1 bg-zinc-800 rounded-full"></div>
          <div className="w-2 h-2 bg-neutral-900 rounded-full"></div>
        </div>

        {/* Simulated Inner Android Screen View */}
        <div 
          id="android-screen"
          className="relative flex-1 bg-white rounded-[38px] overflow-hidden flex flex-col border-[6px] border-[#ffb3c1] shadow-[inset_0_4px_12px_rgba(0,0,0,0.08)] select-none"
        >
          {/* Android Status Bar Widget Header */}
          <div className="h-8 bg-pink-100 flex items-center justify-between px-5 text-pink-700 text-xs font-semibold z-10 border-b border-pink-200">
            {/* Clock */}
            <span className="tracking-wide">{currentTime}</span>
            
            {/* Cute Kitty Bell Status Dot */}
            <div className="flex items-center gap-1 bg-pink-200/60 px-2 py-0.5 rounded-full scale-95 border border-pink-300">
              <Heart className="w-3 h-3 text-rose-500 fill-rose-500 animate-pulse" />
              <span className="text-[10px] text-pink-700">Sweet OS</span>
            </div>

            {/* Icons */}
            <div className="flex items-center gap-1.5 font-medium">
              <button 
                onClick={handleToggleBgm} 
                className="hover:scale-115 transition-transform p-0.5 rounded bg-pink-200 text-pink-700 mr-1 flex items-center justify-center"
                title="Toggle Background Music"
              >
                {bgm ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-pink-400" />}
              </button>
              <Wifi className="w-3.5 h-3.5" />
              <Battery className="w-4 h-4 fill-pink-600 stroke-none" />
            </div>
          </div>

          {/* Actual Screen Application Area */}
          <div className="flex-1 flex flex-col relative overflow-y-auto overflow-x-hidden bg-rose-50/20">
            {children}
          </div>

          {/* Android Sticky Bottom Soft Nav Bar */}
          <div className="h-6 bg-pink-100 flex items-center justify-center gap-16 border-t border-pink-200 z-10 shrink-0">
            <div className="w-3 h-3 border-2 border-pink-400 rotate-45 rounded-sm"></div>
            <div className="w-4 h-4 rounded-full border-2 border-pink-500 bg-pink-100 shadow-sm"></div>
            <div className="w-3.5 h-3.5 border-2 border-pink-400 rounded-md"></div>
          </div>

        </div>

        {/* Hello Kitty Sweet Little Whiskers Drawn on Outside Frame Edge */}
        <div className="absolute -left-5 top-1/4 w-5 h-1 bg-[#ff738e] rounded-full rotate-12"></div>
        <div className="absolute -left-6 top-1/4 translate-y-3 w-6 h-1 bg-[#ff738e] rounded-full"></div>
        <div className="absolute -left-5 top-1/4 translate-y-6 w-5 h-1 bg-[#ff738e] rounded-full -rotate-12"></div>

        <div className="absolute -right-5 top-1/4 w-5 h-1 bg-[#ff738e] rounded-full -rotate-12"></div>
        <div className="absolute -right-6 top-1/4 translate-y-3 w-6 h-1 bg-[#ff738e] rounded-full"></div>
        <div className="absolute -right-5 top-1/4 translate-y-6 w-5 h-1 bg-[#ff738e] rounded-full rotate-12"></div>

      </div>

      {/* Responsive Scaling Informative Note for large screens */}
      <span className="hidden sm:inline-block mt-4 text-pink-500 text-xs text-center px-4 max-w-sm">
        🧁 Click the cute <strong>pink ribbon</strong> or bell on the status bar to toggle retro sweet baking chiptunes background audio!
      </span>

    </div>
  );
}
