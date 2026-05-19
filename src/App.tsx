import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, Sparkles, Plus, Check, Play, RotateCcw, Award, Coffee, BookOpen, 
  Trash2, Volume2, VolumeX, ChefHat, Compass, Flame, Smile, Star, ArrowRight,
  ChevronRight, ArrowLeft, Send
} from 'lucide-react';
import { sound } from './components/AudioEngine';
import PhoneContainer from './components/PhoneContainer';
import { 
  GameMode, CakeState, MacaronState, BobaState, TasteReviewResponse,
  CAKE_FLAVORS, CAKE_SHAPES, MACARON_COLORS, MACARON_FILLINGS, BOBA_BASES
} from './types';

// @ts-ignore
import bannerImage from './assets/images/kitty_bakery_banner_1779226520568.png';
// @ts-ignore
import mascotImage from './assets/images/kitty_chef_mascot_1779226535406.png';

// Cute helper interface for decoration coordinates
interface CakeDecorationItem {
  type: string; // 'bow' | 'cherry' | 'sprinkle' | 'crumb' | 'cream'
  x: number; // percentage
  y: number; // percentage
  emoji: string;
  size: number;
}

// Memory of finished pastries to fill the recipe journal
interface PastryRecord {
  id: string;
  type: 'cake' | 'macaron' | 'boba';
  title: string;
  date: string;
  reviewer: string;
  rating: number;
  letter: string;
  imageRepresentation: string; // Emoji illustration
  details: string;
}

export default function App() {
  const [mode, setMode] = useState<GameMode>('home');
  const [coins, setCoins] = useState<number>(350);
  const [level, setLevel] = useState<number>(1);
  const [exp, setExp] = useState<number>(10);
  const [journal, setJournal] = useState<PastryRecord[]>([
    {
      id: 'pre-1',
      type: 'cake',
      title: 'Strawberry Stardust Ribbon Cake',
      date: 'Just Now',
      reviewer: 'Hello Kitty',
      rating: 5,
      letter: 'Oh my sweetness! This custom pink ribbon cake is the most beautiful thing I have seen today! The strawberry icing is perfectly sweet, and those bows look magnificent.',
      imageRepresentation: '🎂🎀',
      details: 'Heart Shape • Strawberry Flavor • Sweet Pink Icing'
    }
  ]);

  // --- Active Session States ---
  const [cake, setCake] = useState<CakeState>({
    shape: 'circle',
    flavor: 'strawberry',
    step: 'mix',
    bowlIngredients: [],
    isMixed: false,
    bakeProgress: 0,
    isBaked: false,
    icingColor: '#ffccd5', // default sweet pink
    toppings: []
  });

  const [macaron, setMacaron] = useState<MacaronState>({
    shellColor: '#ffccd5',
    fillingFlavor: 'strawberry',
    stampType: 'kitty_face',
    step: 'shells'
  });

  const [boba, setBoba] = useState<BobaState>({
    baseType: 'strawberry_milk',
    iceLevel: 'normal',
    sweetness: 'sweet',
    pearls: 'tapioca',
    whippedCream: true,
    toppings: ['caramel'],
    step: 'brew'
  });

  // Tap-to-Stir action metrics
  const [stirProgress, setStirProgress] = useState(0);
  const [ovensPreheated, setOvensPreheated] = useState(false);
  const [isBakingTimerActive, setIsBakingTimerActive] = useState(false);
  
  // Custom toppings list with coords to paint onto canvas
  const [cakeDecorations, setCakeDecorations] = useState<CakeDecorationItem[]>([]);
  const [selectedToppingEmoji, setSelectedToppingEmoji] = useState<string>('🎀');

  // AI Review Loading state
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [currentReview, setCurrentReview] = useState<TasteReviewResponse | null>(null);

  // Sound indicator
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Play a simple tap & trigger sound engine
  const triggerTap = () => {
    sound.playTap();
  };

  const handleModeChange = (nextMode: GameMode) => {
    sound.playTap();
    setMode(nextMode);
    // Reset reviews on exit
    setCurrentReview(null);
  };

  // Helper level-up rule
  const addExpPoints = (points: number) => {
    const nextExp = exp + points;
    if (nextExp >= 100) {
      setLevel(l => l + 1);
      setExp(nextExp - 100);
      setCoins(c => c + 150);
      sound.playSuccess();
    } else {
      setExp(nextExp);
    }
  };

  // --- 1. CAKE MAKING FUNCTIONS ---
  const handleAddIngredient = (ingredient: string) => {
    if (cake.bowlIngredients.includes(ingredient)) return;
    sound.playBubble();
    setCake(prev => ({
      ...prev,
      bowlIngredients: [...prev.bowlIngredients, ingredient]
    }));
  };

  const handleStirBowl = () => {
    if (cake.bowlIngredients.length < 3) {
      // Must add at least 3 standard base ingredients
      return;
    }
    sound.playBubble();
    const nextProgress = Math.min(stirProgress + 15, 100);
    setStirProgress(nextProgress);
    if (nextProgress === 100) {
      sound.playSuccess();
      setCake(prev => ({ ...prev, isMixed: true }));
    }
  };

  const handleStartBaking = () => {
    if (isBakingTimerActive) return;
    setIsBakingTimerActive(true);
    sound.playBubble();
    
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 5;
      setCake(prev => ({
        ...prev,
        bakeProgress: Math.min(currentProgress, 100)
      }));

      // Cute periodic backing bubble buzz
      if (currentProgress % 20 === 0) {
        sound.playBubble();
      }

      if (currentProgress >= 100) {
        clearInterval(interval);
        setIsBakingTimerActive(false);
        sound.playSuccess();
        setCake(prev => ({ ...prev, isBaked: true }));
      }
    }, 150);
  };

  // Click on the cake base to place selected topping decoration
  const handleDecoratePlate = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    sound.playSparkle();
    const newItem: CakeDecorationItem = {
      type: selectedToppingEmoji === '🎀' ? 'bow' : 'sprinkle',
      x,
      y,
      emoji: selectedToppingEmoji,
      size: Math.random() * 10 + 24 // beautiful stamp size
    };
    setCakeDecorations(prev => [...prev, newItem]);
  };

  // Reset Cake Maker Session
  const resetCakeMaker = () => {
    triggerTap();
    setCake({
      shape: 'circle',
      flavor: 'strawberry',
      step: 'mix',
      bowlIngredients: [],
      isMixed: false,
      bakeProgress: 0,
      isBaked: false,
      icingColor: '#ffccd5',
      toppings: []
    });
    setStirProgress(0);
    setCakeDecorations([]);
    setCurrentReview(null);
  };

  // Ask server-side Gemini backend for automated kitty taste evaluation!
  const getAiTasteReview = async (type: 'cake' | 'macaron' | 'boba') => {
    setIsAiLoading(true);
    triggerTap();

    let detailsPayload = {};
    if (type === 'cake') {
      detailsPayload = {
        shape: cake.shape,
        flavor: cake.flavor,
        icingColor: cake.icingColor,
        toppings: cakeDecorations.map(d => d.emoji)
      };
    } else if (type === 'macaron') {
      detailsPayload = {
        shellColor: macaron.shellColor,
        fillingFlavor: macaron.fillingFlavor,
        stampType: macaron.stampType
      };
    } else {
      detailsPayload = {
        baseType: boba.baseType,
        iceLevel: boba.iceLevel,
        sweetness: boba.sweetness,
        pearls: boba.pearls,
        whippedCream: boba.whippedCream
      };
    }

    try {
      const response = await fetch('/api/taste-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activity: type,
          details: detailsPayload
        })
      });
      const data = await response.json();
      setCurrentReview(data);
      sound.playSuccess();

      // Record to My Dream Recipe Journal
      const nextRecord: PastryRecord = {
        id: 'record-' + Date.now(),
        type,
        title: `${type === 'cake' ? 'Sweet Sparkle Bow Cake' : type === 'macaron' ? 'Pastel Royal Macaron' : 'Dreamy Boba Milk Shake'}`,
        date: 'Today',
        reviewer: data.reviewer || 'Hello Kitty',
        rating: data.rating || 5,
        letter: data.personalLetter || 'Warm sweetheart dessert. So tasty!',
        imageRepresentation: type === 'cake' ? '🎂✨' : type === 'macaron' ? '🍪🌸' : '🧋🎀',
        details: type === 'cake' 
          ? `${cake.shape.toUpperCase()} Shaped Base • Iced in ${cake.icingColor}` 
          : type === 'macaron' 
            ? `Pastel Base • Filled with ${macaron.fillingFlavor}` 
            : `Tea Shake Brew • ${boba.pearls} pearls`
      };

      setJournal(prev => [nextRecord, ...prev]);
      setCoins(c => c + 100);
      addExpPoints(35);

    } catch (err) {
      console.error(err);
      // fallback
      setCurrentReview({
        reviewer: "Hello Kitty",
        rating: 5,
        tasteReview: "This baking creation smells amazing! Mmm... it tastes exactly like stardust and joy! 🧁✨",
        personalLetter: "A magical baking review fallback. We loved your sweet toppings!",
        celebrationSlogan: "Always bake with love and ribbons!"
      });
    } finally {
      setIsAiLoading(false);
    }
  };


  // --- 2. MACARON CREATING FUNCTIONS ---
  const handleShellColorSelect = (hex: string) => {
    sound.playTap();
    setMacaron(m => ({ ...m, shellColor: hex }));
  };

  // Drag-and-Hold / simple timing to fill macaron
  const [fillingLevel, setFillingLevel] = useState(0);
  const [isFillingActive, setIsFillingActive] = useState(false);

  const startPipingFilling = () => {
    sound.playBubble();
    setIsFillingActive(true);
  };
  const stopPipingFilling = () => {
    setIsFillingActive(false);
  };

  useEffect(() => {
    let timer: any;
    if (isFillingActive) {
      timer = setInterval(() => {
        setFillingLevel(level => {
          if (level >= 100) {
            clearInterval(timer);
            sound.playSuccess();
            return 100;
          }
          if (level % 15 === 0) {
             sound.playBubble();
          }
          return level + 10;
        });
      }, 100);
    }
    return () => clearInterval(timer);
  }, [isFillingActive]);

  const resetMacaronMaker = () => {
    triggerTap();
    setMacaron({
      shellColor: '#ffccd5',
      fillingFlavor: 'strawberry',
      stampType: 'kitty_face',
      step: 'shells'
    });
    setFillingLevel(0);
    setCurrentReview(null);
  };


  // --- 3. BOBA TEA CREATING FUNCTIONS ---
  const [shakeCount, setShakeCount] = useState(0);
  const [bobaTapStep, setBobaTapStep] = useState(0); // for shaking interaction

  const handleShakeBoba = () => {
    sound.playBubble();
    setShakeCount(c => {
      const next = c + 1;
      if (next >= 8) {
        sound.playSuccess();
        setTimeout(() => {
          setBoba(b => ({ ...b, step: 'pour' }));
        }, 500);
      }
      return next;
    });
  };

  const resetBobaMaker = () => {
    triggerTap();
    setBoba({
      baseType: 'strawberry_milk',
      iceLevel: 'normal',
      sweetness: 'sweet',
      pearls: 'tapioca',
      whippedCream: true,
      toppings: ['caramel'],
      step: 'brew'
    });
    setShakeCount(0);
    setCurrentReview(null);
  };


  return (
    <PhoneContainer>
      
      {/* Hello Kitty Styled Header Bento Block - Pink thick border with Flat double shadow */}
      <header className="m-3 p-3 bg-white rounded-3xl border-2 border-[#F0ADC2] shadow-[0_5px_0_#F0ADC2] flex justify-between items-center bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-rose-50 via-white to-white select-none">
        <div className="flex items-center gap-2">
          {/* Circular Kitty Chef avatar inside grid frame */}
          <div className="w-10 h-10 rounded-xl bg-pink-100 border border-pink-300 flex items-center justify-center p-0.5 overflow-hidden shadow-sm hover:scale-105 transition-transform active:rotate-3">
            <img 
              src={mascotImage} 
              alt="Kitty Chef Mascot" 
              className="w-full h-full object-contain filter drop-shadow-sm" 
              onError={(e) => {
                // fallback to cute emoji if image missing
                (e.target as HTMLElement).style.display = 'none';
              }} 
            />
            {/* simple backup badge emoji inside the chef box */}
            <span className="text-xl absolute">🎀</span>
          </div>
          <div>
            <span className="block text-xs font-bold text-pink-400">KITTY'S BAKERY</span>
            <span className="block text-[14px] font-black text-rose-800 tracking-tight leading-none">Sweet Chef App</span>
          </div>
        </div>

        {/* Level, Sweet points indicator with Bento label style */}
        <div className="flex items-center gap-2">
          <div className="bg-[#FFF0F6] px-3 py-1 rounded-full border border-pink-200 flex items-center gap-1">
            <span className="text-xs text-rose-500 fill-rose-500 animate-pulse">❤️</span>
            <span className="text-xs font-black text-rose-700">LV.{level}</span>
          </div>
          <div className="bg-amber-100 px-3 py-1 rounded-full border border-amber-300 flex items-center gap-0.5">
            <span className="text-[11px] text-amber-600 font-bold">🍬 {coins}</span>
          </div>
        </div>
      </header>

      {/* EXP Progress bar below header */}
      <div className="mx-4 mb-2 h-1.5 bg-pink-100 rounded-full overflow-hidden border border-pink-200 shrink-0">
        <div className="h-full bg-pink-400 transition-all duration-300" style={{ width: `${exp}%` }}></div>
      </div>

      {/* --- RENDER AREA ACCORDING TO SELECTED STATE --- */}
      
      {/* --------------------- GAME MODULE: HOME SCREEN --------------------- */}
      {mode === 'home' && (
        <div className="p-3 flex-1 flex flex-col gap-4 animate-fadeIn">
          
          {/* Banner Bento Grid box with mascot and cute greetings */}
          <div className="bg-white rounded-[2rem] p-4 border-2 border-[#F0ADC2] shadow-[0_6px_0_#F0ADC2] relative overflow-hidden bg-cover bg-center min-h-[140px] flex flex-col justify-end">
            <div className="absolute inset-0 bg-gradient-to-t from-pink-900/40 via-pink-400/20 to-transparent pointer-events-none"></div>
            
            {/* The beautiful generated watercolor store background banner image */}
            <img 
              src={bannerImage} 
              alt="Kitty Bakery Store Banner" 
              className="absolute inset-0 w-full h-full object-cover opacity-70 saturate-120"
              onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
            />

            <div className="relative z-10 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
              <span className="inline-block px-2 py-0.5 bg-amber-400 text-rose-950 text-[10px] font-black rounded-full mb-1">HELLO KITTY WORLD</span>
              <h2 className="text-lg font-black leading-tight">Sweet Dream Bakery</h2>
              <p className="text-xs font-bold text-pink-50">Create cute desserts with pastel ribbons, sparkles, and stamp rewards!</p>
            </div>
            {/* Floated ribbon icon */}
            <span className="absolute top-3 right-3 text-3xl animate-float">🧁</span>
          </div>

          <h3 className="text-xs font-black text-rose-900 px-1 mt-1 flex items-center gap-1 uppercase tracking-wider">
            <span>✨ Select an Interactive Recipe</span>
            <div className="flex-1 h-[2px] bg-rose-200"></div>
          </h3>

          {/* Bento Grid 2 Column layout of bakery activities */}
          <div className="grid grid-cols-2 gap-3">
            
            {/* Activity 1: Cake Maker */}
            <button 
              id="btn-bake-cake"
              onClick={() => handleModeChange('cake')}
              className="bg-[#FFF4F7] p-3 text-left rounded-[2rem] border-2 border-[#F0ADC2] shadow-[0_5px_0_#F0ADC2] hover:bg-pink-100/70 transition-all flex flex-col justify-between h-36 relative group"
            >
              <div className="bg-white w-9 h-9 rounded-xl flex items-center justify-center text-lg shadow-sm border border-pink-100 group-hover:scale-110 transition-transform">
                🎂
              </div>
              <div>
                <span className="block text-xs font-black text-rose-900">Custom Cake</span>
                <span className="text-[10px] text-pink-500 font-bold leading-tight block">Pour, Bake, Frost, Star Sprinkle!</span>
              </div>
              <span className="absolute top-4 right-3 text-4xl filter drop-shadow opacity-90 group-hover:scale-115 transition-transform">🍰</span>
              <div className="absolute bottom-2 right-2 bg-pink-400 text-white rounded-full p-0.5 text-xs">
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>

            {/* Activity 2: Macaron Atelier */}
            <button 
              id="btn-bake-macarons"
              onClick={() => handleModeChange('macaron')}
              className="bg-[#FFFFF0] p-3 text-left rounded-[2rem] border-2 border-[#EBC885] shadow-[0_5px_0_#EBC885] hover:bg-yellow-50 transition-all flex flex-col justify-between h-36 relative group"
            >
              <div className="bg-white w-9 h-9 rounded-xl flex items-center justify-center text-lg shadow-sm border border-[#fff2d1] group-hover:scale-110 transition-transform">
                🍪
              </div>
              <div>
                <span className="block text-xs font-black text-amber-900">Pastel Macarons</span>
                <span className="text-[10px] text-amber-600 font-bold leading-tight block">Piping fillings & Hello Kitty cute Stamps</span>
              </div>
              <span className="absolute top-4 right-3 text-4xl filter drop-shadow opacity-90 group-hover:scale-115 transition-transform">🌸</span>
              <div className="absolute bottom-2 right-2 bg-amber-400 text-white rounded-full p-0.5 text-xs">
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>

            {/* Activity 3: Boba Milk Tea Shake */}
            <button 
              id="btn-make-boba"
              onClick={() => handleModeChange('boba')}
              className="bg-[#EDF7FF] p-3 text-left rounded-[2rem] border-2 border-[#A8C6DE] shadow-[0_5px_0_#A8C6DE] hover:bg-blue-50 transition-all flex flex-col justify-between h-36 relative group"
            >
              <div className="bg-white w-9 h-9 rounded-xl flex items-center justify-center text-lg shadow-sm border border-[#d6e9f8] group-hover:scale-110 transition-transform">
                🧋
              </div>
              <div>
                <span className="block text-xs font-black text-blue-900">Boba Shake</span>
                <span className="text-[10px] text-blue-600 font-bold leading-tight block">Select tea brew, shake & tapioca pearls</span>
              </div>
              <span className="absolute top-4 right-3 text-4xl filter drop-shadow opacity-90 group-hover:scale-115 transition-transform">⭐</span>
              <div className="absolute bottom-2 right-2 bg-blue-400 text-white rounded-full p-0.5 text-xs">
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>

            {/* Activity 4: Recipe Book & Collection Stamp Journal */}
            <button 
              id="btn-journal"
              onClick={() => handleModeChange('about')}
              className="bg-[#F8F3FF] p-3 text-left rounded-[2rem] border-2 border-[#C0A8DE] shadow-[0_5px_0_#C0A8DE] hover:bg-purple-50 transition-all flex flex-col justify-between h-36 relative group"
            >
              <div className="bg-white w-9 h-9 rounded-xl flex items-center justify-center text-lg shadow-sm border border-[#e5daf5] group-hover:scale-110 transition-transform">
                📔
              </div>
              <div>
                <span className="block text-xs font-black text-purple-900">Sweet Journal</span>
                <span className="text-[10px] text-purple-600 font-bold leading-tight block">AI Friendship Stamps & custom reviews</span>
              </div>
              <span className="absolute top-4 right-3 text-4xl filter drop-shadow opacity-90 group-hover:scale-115 transition-transform">🎁</span>
              <div className="absolute bottom-2 right-2 bg-purple-400 text-white rounded-full p-0.5 text-xs">
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>

          </div>

          {/* Special Hello Kitty cute quote Bento Card */}
          <div className="bg-white border-2 border-pink-300 rounded-3xl p-3 shadow-inner flex items-center gap-3">
            <span className="text-2xl">🎀</span>
            <div className="text-xs font-bold text-pink-700 leading-tight">
              &ldquo;You can never have too many bakery friends, or too many cherries on your homemade stardust cake!&rdquo; - Kitty White
            </div>
          </div>

          {/* Quick Stats Grid bento block */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-[#FFE5F1] rounded-2xl p-2 border border-[#F0ADC2]">
              <span className="block text-[10px] uppercase font-black text-rose-500">Bakes</span>
              <span className="block text-lg font-black text-rose-900">{journal.filter(j => j.id !== 'pre-1').length + 1}</span>
            </div>
            <div className="bg-[#FFE5F1] rounded-2xl p-2 border border-[#F0ADC2]">
              <span className="block text-[10px] uppercase font-black text-rose-500">Hearts</span>
              <span className="block text-lg font-black text-rose-900">❤️ 5/5</span>
            </div>
            <div className="bg-[#FFE5F1] rounded-2xl p-2 border border-[#F0ADC2]">
              <span className="block text-[10px] uppercase font-black text-rose-500">Pastry Collection</span>
              <span className="block text-lg font-black text-rose-900">100%</span>
            </div>
          </div>

        </div>
      )}


      {/* --------------------- GAME MODULE: CAKE MAKER --------------------- */}
      {mode === 'cake' && (
        <div className="p-3 flex-1 flex flex-col gap-3 animate-fadeIn">
          
          <div className="flex items-center justify-between">
            <button 
              onClick={() => handleModeChange('home')}
              className="flex items-center gap-1.5 text-pink-600 font-bold bg-white px-3 py-1.5 rounded-full border border-pink-200 text-xs shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Home
            </button>
            <span className="text-xs font-black text-pink-600 bg-pink-100 px-3 py-1 rounded-full uppercase tracking-wider">
               🧁 Bake a Cute Cake
            </span>
          </div>

          {/* Visual Step Indicator Bento Bar */}
          <div className="grid grid-cols-5 gap-1 text-center bg-white p-2 rounded-2xl border border-pink-200 shadow-sm shrink-0">
            {[
              { id: 'mix', label: 'Mix bowl', num: '1' },
              { id: 'bake', label: 'Bake oven', num: '2' },
              { id: 'frost', label: 'Frost cake', num: '3' },
              { id: 'decorate', label: 'Decorate', num: '4' },
              { id: 'review', label: 'Taste AI', num: '5' }
            ].map((st, i) => {
              const isCurrent = cake.step === st.id;
              const isPassed = ['mix', 'bake', 'frost', 'decorate', 'review'].indexOf(cake.step) > i;
              return (
                <div key={st.id} className="flex flex-col items-center">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                    isCurrent ? 'bg-pink-500 text-white animate-pulse' : isPassed ? 'bg-green-400 text-white' : 'bg-pink-100 text-pink-400'
                  }`}>
                    {st.num}
                  </div>
                  <span className="text-[8px] font-black mt-1 tracking-tight text-pink-700">{st.label}</span>
                </div>
              );
            })}
          </div>

          {/* --- STEP 1: INTERACTIVE MIXING CONTAINER --- */}
          {cake.step === 'mix' && (
            <div className="flex-1 flex flex-col gap-3">
              
              {/* Recipe Instruction Bento Block */}
              <div className="bg-[#FFFFAF] p-3 rounded-[1.5rem] border-2 border-yellow-400 shadow-[0_4px_0_#fbbf24] text-xs">
                <span className="font-extrabold text-amber-900 flex items-center gap-1">
                  <span>📖 Hello Kitty's Recipe Card</span>
                </span>
                <p className="text-amber-800 font-bold mt-1 text-[11px]">
                  Tap at least <strong>3 sweet ingredients</strong> to put them inside our pink mixing bowl, then click <strong>Stir!</strong> until perfectly smooth!
                </p>
              </div>

              {/* Bowl Mixer visual canvas */}
              <div className="flex-1 bg-white rounded-[2rem] border-2 border-[#F0ADC2] shadow-[0_5px_0_#F0ADC2] p-4 flex flex-col justify-center items-center relative min-h-[170px]">
                
                {/* Visual bowl */}
                <div className="relative w-40 h-28 bg-pink-400 rounded-b-full border-t-4 border-pink-500 flex flex-col justify-center items-center shadow-lg transition-transform duration-200">
                  <div className="absolute -top-3 w-44 h-6 bg-pink-300 rounded-full border border-pink-400 flex justify-center items-center">
                    <span className="text-[10px] text-pink-800 font-black">HELLO SWEET MIXER</span>
                  </div>

                  {/* Ingredients floating inside the bowl */}
                  <div className="flex gap-1 flex-wrap justify-center p-3 mt-2">
                    {cake.bowlIngredients.length === 0 ? (
                      <span className="text-[11px] text-white/80 font-bold italic animate-pulse">Bowl is empty! Tap ingredients below...</span>
                    ) : (
                      cake.bowlIngredients.map((ing) => {
                        const icon = ing === 'flour' ? '🌾' : ing === 'milk' ? '🥛' : ing === 'egg' ? '🥚' : ing === 'sugar' ? '🍬' : '🍓';
                        return (
                          <span key={ing} className="text-2xl animate-bounce drop-shadow" title={ing}>
                            {icon}
                          </span>
                        );
                      })
                    )}
                  </div>

                  {/* Stirring spoon widget */}
                  {stirProgress > 0 && stirProgress < 100 && (
                    <div className="absolute top-[-25px] w-6 h-20 bg-amber-200 border-2 border-amber-400 rounded-t-xl origin-bottom animate-bounce rotate-12"></div>
                  )}
                </div>

                {/* Progress metrics */}
                <div className="w-full max-w-xs mt-6 text-center">
                  <div className="h-4 bg-pink-100 rounded-full overflow-hidden border border-pink-200">
                    <div className="h-full bg-pink-500 transition-all duration-200" style={{ width: `${stirProgress}%` }}></div>
                  </div>
                  <span className="text-xs font-black text-pink-600 mt-1 block">Mixing Batter: {stirProgress}% Complete</span>
                </div>
              </div>

              {/* Ingredients Options grid */}
              <div className="bg-white rounded-[2rem] p-3 border-2 border-[#F0ADC2] shadow-[0_5px_0_#F0ADC2]">
                <span className="block text-[10px] font-black text-rose-800 uppercase tracking-widest mb-2">🧺 Fresh Cupboard Ingredients</span>
                <div className="grid grid-cols-5 gap-1.5 justify-items-center">
                  {[
                    { id: 'flour', name: 'Flour', emoji: '🌾' },
                    { id: 'egg', name: 'Eggs', emoji: '🥚' },
                    { id: 'milk', name: 'Cream Milk', emoji: '🥛' },
                    { id: 'sugar', name: 'Sweet Sugar', emoji: '🍬' },
                    { id: 'strawberries', name: 'Sweet Berries', emoji: '🍓' }
                  ].map((ing) => {
                    const isAdded = cake.bowlIngredients.includes(ing.id);
                    return (
                      <button
                        key={ing.id}
                        disabled={isAdded}
                        onClick={() => handleAddIngredient(ing.id)}
                        className={`w-12 h-14 rounded-2xl flex flex-col items-center justify-center border transition-all ${
                          isAdded 
                            ? 'bg-pink-100 border-pink-300 opacity-50 scale-90 cursor-not-allowed' 
                            : 'bg-[#FFF0F6] border-pink-200 hover:border-pink-400 active:scale-95'
                        }`}
                      >
                        <span className="text-xl">{ing.emoji}</span>
                        <span className="text-[8px] font-black mt-1 text-pink-700">{ing.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Control row */}
              <div className="flex gap-2 mt-auto">
                <button 
                  onClick={resetCakeMaker}
                  className="flex-1 bg-white border-2 border-pink-300 py-3 rounded-2xl text-pink-500 font-bold text-xs shadow-sm hover:bg-pink-50"
                >
                  Clear Bowl
                </button>
                <button
                  disabled={cake.bowlIngredients.length < 3}
                  onClick={handleStirBowl}
                  className={`flex-1 py-3 rounded-2xl font-black text-xs shadow-[0_4px_0_#b91c1c] text-white border-2 border-red-700 transition-all ${
                    cake.bowlIngredients.length < 3 
                      ? 'bg-rose-300 opacity-60 cursor-not-allowed border-rose-300 shadow-none' 
                      : stirProgress >= 100 
                        ? 'bg-green-500 border-green-700 shadow-[0_4px_0_#15803d]' 
                        : 'bg-red-500'
                  }`}
                >
                  {stirProgress >= 100 ? 'Batter is Mix! 💖' : '🧁 Stir Batter!'}
                </button>
              </div>

              {cake.isMixed && (
                <button
                  onClick={() => setCake(prev => ({ ...prev, step: 'bake' }))}
                  className="w-full bg-pink-500 text-white rounded-2xl py-3 border-2 border-pink-700 shadow-[0_4px_0_#9d174d] font-black text-xs tracking-wider animate-bounce flex items-center justify-center gap-1"
                >
                  Let's Bake! <ArrowRight className="w-4 h-4" />
                </button>
              )}

            </div>
          )}

          {/* --- STEP 2: DIGITAL OVEN BAKING WITH LIVE TIMER --- */}
          {cake.step === 'bake' && (
            <div className="flex-1 flex flex-col gap-3">
              
              <div className="bg-[#EDF7FF] p-3 rounded-[1.5rem] border-2 border-blue-400 shadow-[0_4px_0_#3b82f6] text-xs">
                <span className="font-extrabold text-[#1e3a8a] flex items-center gap-1">
                  <span>⏲️ Playful digital Oven preheated</span>
                </span>
                <p className="text-blue-800 font-bold mt-1 text-[11px]">
                  Place Hello Kitty's special cake tin shape into the digital toaster oven. Tap the preheat switch and bake to golden brown!
                </p>
              </div>

              {/* Selection of Cake base shapes */}
              <div className="bg-white rounded-3xl p-3 border-2 border-[#A8C6DE] shadow-[0_4px_0_#A8C6DE]">
                <span className="block text-[10px] font-black text-blue-900 uppercase mb-2">🎁 Select Your Cake Base Shape</span>
                <div className="grid grid-cols-4 gap-2">
                  {CAKE_SHAPES.map((sh) => {
                    const isSelected = cake.shape === sh.id;
                    const shapeEmoji = sh.id === 'circle' ? '⭕' : sh.id === 'heart' ? '❤️' : sh.id === 'star' ? '⭐' : '🐱';
                    return (
                      <button
                        key={sh.id}
                        onClick={() => { triggerTap(); setCake(prev => ({ ...prev, shape: sh.id as any })); }}
                        className={`p-2 rounded-2xl border flex flex-col items-center gap-1 text-center transition-all ${
                          isSelected 
                            ? 'bg-blue-100 border-blue-400 font-black' 
                            : 'bg-[#FFF8FB] border-pink-100'
                        }`}
                      >
                        <span className="text-2xl">{shapeEmoji}</span>
                        <span className="text-[9px] text-blue-950 truncate w-full">{sh.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Choose flavor mix style */}
              <div className="bg-white rounded-3xl p-3 border-2 border-[#A8C6DE] shadow-[0_4px_0_#A8C6DE]">
                <span className="block text-[10px] font-black text-blue-900 uppercase mb-1">🍓 Cake Flavor Infusion</span>
                <div className="grid grid-cols-2 gap-2">
                  {CAKE_FLAVORS.map((fl) => {
                    const isSelected = cake.flavor === fl.id;
                    return (
                      <button
                        key={fl.id}
                        onClick={() => { triggerTap(); setCake(prev => ({ ...prev, flavor: fl.id as any })); }}
                        className={`p-2 rounded-xl text-left border flex items-center gap-2 transition-all ${
                          isSelected ? 'bg-amber-50 border-amber-400 font-black scale-[1.02]' : 'bg-stone-50 border-stone-200'
                        }`}
                      >
                        <div className={`w-3 h-3 rounded-full ${fl.color}`}></div>
                        <span className="text-[10px] text-stone-800 leading-tight">{fl.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Oven Canvas Graphic */}
              <div className="flex-1 bg-white rounded-3xl border-2 border-blue-300 shadow-md p-4 flex flex-col justify-center items-center relative min-h-[160px]">
                {/* Visual Oven Toaster box */}
                <div className="w-52 h-36 bg-blue-500 rounded-3xl border-4 border-blue-600 p-2 relative flex flex-col justify-between shadow-inner">
                  
                  {/* Digital glass screen view showing the cake inside */}
                  <div className={`flex-1 ${isBakingTimerActive ? 'bg-amber-100/90' : 'bg-slate-300'} rounded-2xl border-2 border-blue-700 flex flex-col items-center justify-center transition-colors relative overflow-hidden`}>
                    
                    {/* Glowing golden stardust */}
                    {isBakingTimerActive && (
                      <div className="absolute inset-0 bg-yellow-400/20 animate-pulse pointer-events-none"></div>
                    )}

                    {/* Cake inside the oven */}
                    <div className="text-4xl animate-bounce">
                      {cake.isBaked ? '🥮' : '🧁'}
                    </div>

                    <span className="text-[10px] bg-blue-900 text-white font-extrabold px-2 py-0.5 rounded-full mt-2">
                      {cake.bakeProgress}%
                    </span>
                  </div>

                  {/* Oven mechanical knobs */}
                  <div className="h-6 flex justify-between items-center px-2">
                    <div className="flex gap-1.5">
                      <div className="w-4 h-4 bg-zinc-800 rounded-full border border-zinc-500 animate-spin-slow"></div>
                      <div className="w-4 h-4 bg-zinc-800 rounded-full border border-zinc-500"></div>
                    </div>
                    {/* Status lamp */}
                    <div className={`w-2.5 h-2.5 rounded-full ${isBakingTimerActive ? 'bg-red-500 animate-ping' : 'bg-zinc-600'}`}></div>
                  </div>

                </div>
              </div>

              {/* Control bake trigger */}
              <div className="flex gap-2 mt-auto">
                <button
                  onClick={handleStartBaking}
                  disabled={isBakingTimerActive || cake.isBaked}
                  className={`flex-1 py-3 rounded-2xl font-black text-xs text-white border-2 transition-all ${
                    cake.isBaked 
                      ? 'bg-green-500 border-green-700 shadow-none' 
                      : isBakingTimerActive 
                        ? 'bg-yellow-400 border-yellow-600 cursor-not-allowed shadow-none' 
                        : 'bg-blue-600 border-blue-800 shadow-[0_4px_0_#1e3a8a]'
                  }`}
                >
                  {cake.isBaked ? 'Oven Complete! 🧁' : isBakingTimerActive ? 'Baking in progress...' : '🔥 Switch on Oven!'}
                </button>
              </div>

              {cake.isBaked && (
                <button
                  onClick={() => setCake(prev => ({ ...prev, step: 'frost' }))}
                  className="w-full bg-pink-500 text-white rounded-2xl py-3 border-2 border-pink-700 shadow-[0_4px_0_#9d174d] font-black text-xs tracking-wider animate-bounce flex items-center justify-center gap-1"
                >
                  Let's Frost & Spread! <ArrowRight className="w-4 h-4" />
                </button>
              )}

            </div>
          )}

          {/* --- STEP 3: FROST & SWEET CREAM APPLICATOR --- */}
          {cake.step === 'frost' && (
            <div className="flex-1 flex flex-col gap-3 animate-fadeIn">
              
              <div className="bg-[#FFFFF0] p-3 rounded-[1.5rem] border-2 border-[#EBC885] shadow-[0_4px_0_#fbbf24] text-xs">
                <span className="font-extrabold text-amber-900 flex items-center gap-1">
                  <span>🎨 Frosting Atelier</span>
                </span>
                <p className="text-amber-800 font-bold mt-1 text-[11px]">
                  Pick your favorite strawberry, chocolate, or sweet melon frosting paste color, then squeeze to spread it cleanly over the cake!
                </p>
              </div>

              {/* Frosting Color Switcher */}
              <div className="bg-white rounded-3xl p-3 border-2 border-stone-200">
                <span className="block text-[10px] font-black text-stone-700 uppercase mb-2">🧁 Choose Icing Cream Paste Color</span>
                <div className="flex gap-2 justify-around">
                  {[
                    { hex: '#ffccd5', name: 'Sweet Pink', color: 'bg-[#ffccd5]' },
                    { hex: '#fff8db', name: 'Custard Yellow', color: 'bg-[#fff8db]' },
                    { hex: '#cbf3d2', name: 'Melon Green', color: 'bg-[#cbf3d2]' },
                    { hex: '#d1e6fc', name: 'Star Blue', color: 'bg-[#d1e6fc]' },
                    { hex: '#78350f', name: 'Fudge Choco', color: 'bg-amber-900' }
                  ].map((ic) => {
                    const isSelected = cake.icingColor === ic.hex;
                    return (
                      <button
                        key={ic.hex}
                        onClick={() => { triggerTap(); setCake(prev => ({ ...prev, icingColor: ic.hex })); }}
                        className={`w-9 h-9 rounded-full ${ic.color} border-2 transition-all relative ${
                          isSelected ? 'border-pink-500 scale-110 shadow-md ring-4 ring-pink-100' : 'border-stone-300'
                        }`}
                        title={ic.name}
                      >
                        {isSelected && <Check className="w-4 h-4 text-pink-600 mx-auto" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Large interactive icing plate canvas */}
              <div className="flex-1 bg-white rounded-3xl border-2 border-pink-200 shadow-md p-4 flex flex-col justify-center items-center relative min-h-[170px]">
                <span className="absolute top-2 left-3 text-[10px] text-pink-400 font-bold uppercase tracking-wider">Cake Painting Plate</span>
                
                {/* Pre-baked cake base representation with color icing applied */}
                <div 
                  className="w-36 h-36 border-4 border-dashed border-pink-300 rounded-full flex items-center justify-center relative cursor-move hover:bg-pink-50/50 transition-colors"
                  style={{ backgroundColor: cake.icingColor }}
                >
                  <span className="text-[54px] filter drop-shadow">🎂</span>
                  
                  {/* Bow Badge Overlaid */}
                  <div className="absolute top-0 right-1 text-3xl animate-bounce">🎀</div>

                  {/* Shaped container decoration styling indicators */}
                  <div className="absolute bottom-2 bg-white/90 border border-pink-300 px-3 py-1 rounded-full text-[9px] text-[#5D3249] font-black">
                    {cake.shape.toUpperCase()} SHAPED BASE
                  </div>
                </div>
              </div>

              {/* Continue button row */}
              <button
                onClick={() => setCake(prev => ({ ...prev, step: 'decorate' }))}
                className="w-full mt-auto bg-pink-500 text-white rounded-2xl py-3 border-2 border-pink-700 shadow-[0_4px_0_#9d174d] font-black text-xs tracking-wider animate-bounce flex items-center justify-center gap-1"
              >
                Let's Decorate & Stamp! <ArrowRight className="w-4 h-4" />
              </button>

            </div>
          )}

          {/* --- STEP 4: INTERACTIVE TOPPING DRAWER AND PLACE ON CANVAS --- */}
          {cake.step === 'decorate' && (
            <div className="flex-1 flex flex-col gap-3">
              
              <div className="bg-[#FFF4F7] p-3 rounded-[1.5rem] border-2 border-pink-400 shadow-[0_4px_0_#ec4899] text-xs">
                <span className="font-extrabold text-[#9d174d] flex items-center gap-1">
                  <span>✨ Hello Kitty's Stamp Palette</span>
                </span>
                <p className="text-pink-800 font-bold mt-1 text-[11px]">
                  Select a pastry ribbon or topping from the bar below, then <strong>tap cleanly inside the plate box</strong> to stick them on the cake! Try many!
                </p>
              </div>

              {/* Topping choices horizontal bar */}
              <div className="bg-white rounded-2xl p-2.5 border border-pink-300 flex justify-around gap-1.5 shrink-0">
                {[
                  { emoji: '🎀', label: 'Kitty Bow' },
                  { emoji: '🍓', label: 'Sweet Berry' },
                  { emoji: '🍒', label: 'Red Cherry' },
                  { emoji: '✨', label: 'Gold Star' },
                  { emoji: '🍫', label: 'Choco Ribbon' },
                  { emoji: '🍦', label: 'Whip Dollop' }
                ].map((top) => {
                  const isSelected = selectedToppingEmoji === top.emoji;
                  return (
                    <button
                      key={top.emoji}
                      onClick={() => { triggerTap(); setSelectedToppingEmoji(top.emoji); }}
                      className={`w-9 h-11 rounded-lg flex flex-col items-center justify-center border transition-all ${
                        isSelected 
                          ? 'bg-pink-100 border-pink-500 font-black scale-105 shadow-inner' 
                          : 'bg-pink-50/20 border-pink-100 hover:border-pink-200'
                      }`}
                    >
                      <span className="text-xl">{top.emoji}</span>
                      <span className="text-[7px] text-pink-700 font-black mt-0.5 whitespace-nowrap">{top.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Massive Tap-to-Decorate Canvas Box */}
              <div 
                id="topping-canvas-frame"
                className="flex-1 bg-pink-50/40 rounded-3xl border-2 border-pink-300 shadow-md p-4 flex flex-col justify-center items-center relative overflow-hidden bg-[radial-gradient(#fed7aa_1px,transparent_1px)] [background-size:16px_16px] min-h-[190px]"
                onClick={handleDecoratePlate}
              >
                <span className="absolute top-2 right-3 text-[10px] bg-pink-100 border border-pink-300 text-pink-500 font-black px-2 py-0.5 rounded-full select-none">
                  Tap Inside to Stick Toppings! 🧁
                </span>

                {/* Cake Base structure inside plate */}
                <div 
                  className="w-44 h-44 rounded-full border-4 border-[#ffb3c1] shadow-[#ec4899_0_12px_18px_-8px] flex items-center justify-center relative p-3 transition-transform duration-300 pointer-events-none"
                  style={{ backgroundColor: cake.icingColor }}
                >
                  {/* Silhouette text */}
                  <div className="absolute top-3 text-rose-500 text-[10px] font-black uppercase tracking-widest opacity-60">
                    {cake.shape} Base
                  </div>

                  {/* Centered big birthday cake symbol */}
                  <span className="text-6xl drop-shadow-lg filter scale-110">🎂</span>

                  {/* Placed coordinates of custom toppings */}
                  {cakeDecorations.map((item, idx) => (
                    <div
                      key={idx}
                      style={{ 
                        position: 'absolute', 
                        left: `${item.x}%`, 
                        top: `${item.y}%`, 
                        transform: 'translate(-50%, -50%)',
                        fontSize: `${item.size}px`,
                        pointerEvents: 'none'
                      }}
                      className="drop-shadow-md select-none animate-float filter duration-200"
                    >
                      {item.emoji}
                    </div>
                  ))}
                </div>

                <div className="absolute bottom-2 left-3">
                  <span className="text-[10px] text-pink-700 font-bold">
                    Toppings placed: <strong>{cakeDecorations.length}</strong> stickers
                  </span>
                </div>
              </div>

              {/* Controls bar */}
              <div className="flex gap-2.5 mt-auto">
                <button
                  onClick={() => { triggerTap(); setCakeDecorations([]); }}
                  className="flex-1 bg-white border border-stone-300 py-3 rounded-xl font-bold text-xs text-stone-600 hover:bg-stone-50"
                >
                  Reset Toppings
                </button>
                <button
                  onClick={() => { triggerTap(); setCake(prev => ({ ...prev, step: 'review' })); getAiTasteReview('cake'); }}
                  className="flex-1 bg-[#ff738e] text-white py-3 border-2 border-red-700 shadow-[0_4px_0_#9d174d] rounded-xl font-black text-xs flex items-center justify-center gap-1 hover:brightness-105"
                >
                  Serve Cake to Friends! 🎀
                </button>
              </div>

            </div>
          )}

          {/* --- STEP 5: REVIEW MODAL CHAT WITH SANRIO FRIEND --- */}
          {cake.step === 'review' && (
            <div className="flex-1 flex flex-col gap-3 animate-fadeIn">
              {renderReviewComponent('cake', resetCakeMaker)}
            </div>
          )}

        </div>
      )}


      {/* --------------------- GAME MODULE: PASTEL MACARONS --------------------- */}
      {mode === 'macaron' && (
        <div className="p-3 flex-1 flex flex-col gap-3 animate-fadeIn">
          
          <div className="flex items-center justify-between">
            <button 
              onClick={() => handleModeChange('home')}
              className="flex items-center gap-1.5 text-amber-600 font-bold bg-white px-3 py-1.5 rounded-full border border-amber-200 text-xs shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Home
            </button>
            <span className="text-xs font-black text-amber-600 bg-amber-100 px-3 py-1 rounded-full uppercase tracking-wider">
               🌸 Pastel Macarons
            </span>
          </div>

          {/* Visual Step Indicator Bento Bar */}
          <div className="grid grid-cols-4 gap-1 text-center bg-white p-2 rounded-2xl border border-amber-200 shadow-sm shrink-0">
            {[
              { id: 'shells', label: 'Color Shells', num: '1' },
              { id: 'filling', label: 'Fill Custard', num: '2' },
              { id: 'stamp', label: 'Art Stamp', num: '3' },
              { id: 'review', label: 'Taste AI', num: '4' }
            ].map((st, i) => {
              const isCurrent = macaron.step === st.id;
              const isPassed = ['shells', 'filling', 'stamp', 'review'].indexOf(macaron.step) > i;
              return (
                <div key={st.id} className="flex flex-col items-center">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                    isCurrent ? 'bg-amber-400 text-white animate-pulse' : isPassed ? 'bg-green-400 text-white' : 'bg-amber-100 text-amber-400'
                  }`}>
                    {st.num}
                  </div>
                  <span className="text-[8px] font-black mt-1 tracking-tight text-amber-700">{st.label}</span>
                </div>
              );
            })}
          </div>

          {/* --- MACARON STEP 1: SHELLS ATELIER --- */}
          {macaron.step === 'shells' && (
            <div className="flex-1 flex flex-col gap-3 animate-fadeIn">
              
              <div className="bg-[#FFFFF0] p-3 rounded-[1.5rem] border-2 border-amber-300 shadow-[0_4px_0_#f43f5e] text-xs">
                <span className="font-extrabold text-amber-900 flex items-center gap-1">
                  <span>🌸 Macaron Shell Pigments</span>
                </span>
                <p className="text-amber-800 font-bold mt-1 text-[11px]">
                  Pick your favorite bright dream hue color pigment for the outer sweet almond sugar shells!
                </p>
              </div>

              {/* Color list choices */}
              <div className="bg-white rounded-3xl p-4 border border-amber-200">
                <span className="block text-[10px] text-amber-800 font-black mb-2 uppercase">Pigment Palette</span>
                <div className="grid grid-cols-5 gap-2">
                  {MACARON_COLORS.map((col) => {
                    const isSelected = macaron.shellColor === col.hex;
                    return (
                      <button
                        key={col.hex}
                        onClick={() => handleShellColorSelect(col.hex)}
                        style={{ backgroundColor: col.hex }}
                        className={`w-10 h-10 rounded-full border-2 transition-all flex items-center justify-center ${
                          isSelected ? 'scale-110 border-amber-400 ring-4 ring-amber-100' : 'border-stone-200 hover:scale-105'
                        }`}
                        title={col.name}
                      >
                        {isSelected && <Check className="w-4 h-4 text-amber-900 mx-auto font-black" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Macaron raw baking trays representation */}
              <div className="flex-1 bg-white rounded-[2rem] border-2 border-[#EBC885] shadow-[0_5px_0_#EBC885] p-6 flex flex-col justify-center items-center min-h-[160px]">
                
                {/* Visual Sweet shells */}
                <div className="flex gap-4">
                  <div 
                    style={{ backgroundColor: macaron.shellColor }}
                    className="w-16 h-16 rounded-[40%] border-4 border-amber-300/40 flex items-center justify-center shadow-lg transition-colors"
                  >
                    <span className="text-3xl">🌸</span>
                  </div>
                  <div 
                    style={{ backgroundColor: macaron.shellColor }}
                    className="w-16 h-16 rounded-[40%] border-4 border-amber-300/40 flex items-center justify-center shadow-lg transition-colors"
                  >
                    <span className="text-3xl">🎀</span>
                  </div>
                </div>

                <span className="text-xs font-black text-amber-700 mt-4 block">Perfect Almond Biscuit Shells Selected!</span>
              </div>

              {/* Forward control */}
              <button
                onClick={() => setMacaron(prev => ({ ...prev, step: 'filling' }))}
                className="w-full mt-auto bg-amber-400 text-amber-950 rounded-2xl py-3 border-2 border-amber-600 shadow-[0_4px_0_#d97706] font-black text-xs tracking-wider flex items-center justify-center gap-1 active:scale-98"
              >
                Pipe Sweet Cream! <ArrowRight className="w-4 h-4" />
              </button>

            </div>
          )}

          {/* --- MACARON STEP 2: FILLING CUSTOM DOLLOP ENGINES --- */}
          {macaron.step === 'filling' && (
            <div className="flex-1 flex flex-col gap-3 animate-fadeIn">
              
              <div className="bg-[#FFFAF0] p-3 rounded-[1.5rem] border-2 border-[#EBC885] shadow-[0_4px_0_#EBC885] text-xs">
                <span className="font-extrabold text-amber-950 flex items-center gap-1">
                  <span>🧁 Pippet Squeezer Machine</span>
                </span>
                <p className="text-amber-800 font-bold mt-1 text-[11px]">
                  Pick a custard flavor, then **press and hold** the big pink nozzle button below to pipe a gorgeous creamy filling!
                </p>
              </div>

              {/* Custard flavor choices */}
              <div className="bg-white rounded-3xl p-3 border border-amber-200">
                <span className="block text-[10px] text-amber-800 font-black mb-2 uppercase">Core Filling Custard</span>
                <div className="grid grid-cols-2 gap-2">
                  {MACARON_FILLINGS.map((fil) => {
                    const isSelected = macaron.fillingFlavor === fil.id;
                    return (
                      <button
                        key={fil.id}
                        onClick={() => { triggerTap(); setMacaron(m => ({ ...m, fillingFlavor: fil.id })); }}
                        className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                          isSelected ? 'bg-amber-100 border-amber-400 font-black' : 'bg-amber-50/10 border-stone-200'
                        }`}
                      >
                        <div className="w-4 h-4 rounded" style={{ backgroundColor: fil.color }}></div>
                        <span className="text-[10px] text-amber-950">{fil.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Squeezing Plate */}
              <div className="flex-1 bg-white rounded-3xl border border-stone-200 p-4 flex flex-col justify-center items-center min-h-[170px] relative">
                
                {/* Visual cream pipeline */}
                <div className="relative w-40 h-36 border border-dashed border-amber-200 rounded-3xl flex flex-col items-center justify-center overflow-hidden">
                  
                  {/* Top Shell */}
                  <div 
                    style={{ backgroundColor: macaron.shellColor }}
                    className="w-24 h-6 rounded-full opacity-40 translate-y-[-10px]"
                  />

                  {/* Piping Nozzle indicator */}
                  <div className="absolute top-2 w-4 h-12 bg-zinc-300 border-x-2 border-zinc-500 rounded-b" />

                  {/* The Cream Custard inside */}
                  <div 
                    style={{ 
                      backgroundColor: MACARON_FILLINGS.find(f => f.id === macaron.fillingFlavor)?.color || '#ff8ca3',
                      transform: `scale(${fillingLevel / 100})`,
                      opacity: fillingLevel > 0 ? 1 : 0
                    }}
                    className="w-20 h-12 rounded-full transition-transform duration-200 relative flex items-center justify-center"
                  >
                    <span className="text-white text-[10px] font-black">{fillingLevel}% Cream</span>
                  </div>

                  {/* Bottom Shell */}
                  <div 
                    style={{ backgroundColor: macaron.shellColor }}
                    className="w-24 h-8 rounded-full border-2 border-[#fff-50] shadow-sm mt-3"
                  />

                </div>

                <span className="text-[11px] text-stone-500 mt-2 font-bold">Cream filling level: {fillingLevel}%</span>
              </div>

              {/* Button interaction row: Click & Hold */}
              <div className="flex gap-2">
                <button
                  onMouseDown={startPipingFilling}
                  onMouseUp={stopPipingFilling}
                  onTouchStart={startPipingFilling}
                  onTouchEnd={stopPipingFilling}
                  className="flex-1 bg-amber-400 hover:bg-amber-500 text-amber-950 py-3 rounded-2xl font-black text-xs active:scale-95 transition-all text-center border-2 border-amber-600 shadow-[0_4px_0_#d97706] touch-none select-none"
                >
                  {isFillingActive ? '🍰 Squeezing Cream...' : '👉 TAP & HOLD TO FILL CREAM'}
                </button>
              </div>

              {fillingLevel >= 80 && (
                <button
                  onClick={() => setMacaron(prev => ({ ...prev, step: 'stamp' }))}
                  className="w-full bg-pink-500 text-white rounded-2xl py-3 border-2 border-pink-700 shadow-[0_4px_0_#9d174d] font-black text-xs tracking-wider animate-bounce flex items-center justify-center gap-1"
                >
                  We are ready for Hot Stamp! <ArrowRight className="w-4 h-4" />
                </button>
              )}

            </div>
          )}

          {/* --- MACARON STEP 3: SANRIO LOGO METAL STAMP ENGRAVING --- */}
          {macaron.step === 'stamp' && (
            <div className="flex-1 flex flex-col gap-3 animate-fadeIn">
              
              <div className="bg-[#EDF7FF] p-3 rounded-[1.5rem] border-2 border-blue-300 shadow-[0_4px_0_#60a5fa] text-xs">
                <span className="font-extrabold text-[#1e3a8a] flex items-center gap-1">
                  <span>🎨 Hot Metal Brand-Stamp</span>
                </span>
                <p className="text-blue-800 font-bold mt-1 text-[11px]">
                  Pick an adorable Hello Kitty emblem brand stamp to heat-print elegantly onto your freshly assembled sugary macaron face!
                </p>
              </div>

              {/* Stamps Choices Horizontal Bar */}
              <div className="bg-white rounded-2xl p-2 border border-stone-200 flex justify-around">
                {[
                  { id: 'kitty_face', emoji: '🐱', name: 'Kitty Face' },
                  { id: 'cute_bow', emoji: '🎀', name: 'Cute Bow' },
                  { id: 'tiny_heart', emoji: '❤️', name: 'Love Heart' },
                  { id: 'star', emoji: '⭐', name: 'Sparkle Star' }
                ].map((st) => {
                  const isSelected = macaron.stampType === st.id;
                  return (
                    <button
                      key={st.id}
                      onClick={() => { triggerTap(); setMacaron(m => ({ ...m, stampType: st.id as any })); }}
                      className={`px-3 py-2 rounded-xl flex flex-col items-center gap-1 border transition-all ${
                        isSelected ? 'bg-amber-100 border-amber-400 font-black' : 'bg-stone-50 border-stone-100'
                      }`}
                    >
                      <span className="text-2xl">{st.emoji}</span>
                      <span className="text-[9px] text-[#5d3249]">{st.name}</span>
                    </button>
                  );
                })}
              </div>

              {/* Assembled stamped representation */}
              <div className="flex-1 bg-white rounded-3xl p-6 border-2 border-amber-300 shadow flex flex-col justify-center items-center min-h-[160px]">
                
                {/* 3D Double Shell Assembled Macaron */}
                <div className="relative flex flex-col items-center justify-center scale-110">
                  
                  {/* Top Shell with stamp printed */}
                  <div 
                    style={{ backgroundColor: macaron.shellColor }}
                    className="w-32 h-14 rounded-full border-b-4 border-amber-300 flex items-center justify-center relative shadow-lg"
                  >
                    {/* The stamp icon logo representing on the face */}
                    <div className="text-3xl opacity-80 filter saturate-150 animate-pulse">
                      {macaron.stampType === 'kitty_face' ? '🐱' : macaron.stampType === 'cute_bow' ? '🎀' : macaron.stampType === 'tiny_heart' ? '❤️' : '⭐'}
                    </div>
                  </div>

                  {/* Custard creamy middle layer */}
                  <div 
                    style={{ backgroundColor: MACARON_FILLINGS.find(f => f.id === macaron.fillingFlavor)?.color || '#ff8ca3' }}
                    className="w-28 h-4 rounded-full shadow-inner z-10 translate-y-[-4px]"
                  />

                  {/* Bottom Shell */}
                  <div 
                    style={{ backgroundColor: macaron.shellColor }}
                    className="w-32 h-10 rounded-full bg-rose-200 shadow-xl border-t border-black/10 translate-y-[-8px]"
                  />

                </div>

                <div className="bg-[#FFF4F7] px-4 py-1.5 rounded-full border border-pink-200 mt-6 text-[10px] text-pink-700 font-extrabold flex items-center gap-1">
                  <span>🌸 Custom Stamp Engraved!</span>
                </div>

              </div>

              {/* Servings control */}
              <button
                onClick={() => { triggerTap(); setMacaron(prev => ({ ...prev, step: 'review' })); getAiTasteReview('macaron'); }}
                className="w-full mt-auto bg-[#ff738e] text-white py-3 border-2 border-red-700 shadow-[0_4px_0_#9d174d] rounded-xl font-black text-xs flex items-center justify-center gap-1"
              >
                Serve Macaron to Friends! 🎁
              </button>

            </div>
          )}

          {/* --- MACARON STEP 4: AI REVIEW PREVIEW --- */}
          {macaron.step === 'review' && (
            <div className="flex-1 flex flex-col gap-3 animate-fadeIn">
              {renderReviewComponent('macaron', resetMacaronMaker)}
            </div>
          )}

        </div>
      )}


      {/* --------------------- GAME MODULE: BOBA MILK SHAKE --------------------- */}
      {mode === 'boba' && (
        <div className="p-3 flex-1 flex flex-col gap-3 animate-fadeIn">
          
          <div className="flex items-center justify-between">
            <button 
              onClick={() => handleModeChange('home')}
              className="flex items-center gap-1.5 text-blue-600 font-bold bg-white px-3 py-1.5 rounded-full border border-blue-200 text-xs shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Home
            </button>
            <span className="text-xs font-black text-blue-600 bg-blue-100 px-3 py-1 rounded-full uppercase tracking-wider">
               🧋 Boba Milk Tea
            </span>
          </div>

          {/* Visual Step Indicator Bento Bar */}
          <div className="grid grid-cols-5 gap-1 text-center bg-white p-2 rounded-2xl border border-blue-200 shadow-sm shrink-0">
            {[
              { id: 'brew', label: 'Flavor Base', num: '1' },
              { id: 'shake', label: 'Shake Mix', num: '2' },
              { id: 'pour', label: 'Cup Pearls', num: '3' },
              { id: 'decoration', label: 'Straw / Bow', num: '4' },
              { id: 'review', label: 'Taste AI', num: '5' }
            ].map((st, i) => {
              const isCurrent = boba.step === st.id;
              const isPassed = ['brew', 'shake', 'pour', 'decoration', 'review'].indexOf(boba.step) > i;
              return (
                <div key={st.id} className="flex flex-col items-center">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                    isCurrent ? 'bg-blue-400 text-white animate-pulse' : isPassed ? 'bg-green-400 text-white' : 'bg-blue-100 text-blue-400'
                  }`}>
                    {st.num}
                  </div>
                  <span className="text-[8px] font-black mt-1 tracking-tight text-blue-700">{st.label}</span>
                </div>
              );
            })}
          </div>

          {/* --- BOBA STEP 1: BREW BASE SELECT --- */}
          {boba.step === 'brew' && (
            <div className="flex-1 flex flex-col gap-3 animate-fadeIn">
              
              <div className="bg-[#EDF7FF] p-3 rounded-[1.5rem] border-2 border-blue-300 shadow-[0_4px_0_#93c5fd] text-xs">
                <span className="font-extrabold text-[#1e3a8a] flex items-center gap-1">
                  <span>🧋 Sweet Milk Tea Brew</span>
                </span>
                <p className="text-blue-800 font-bold mt-1 text-[11px]">
                  Pick your favorite classic purple taro cream, strawberry shake, ceremonial matcha, or classic brown milk tea base!
                </p>
              </div>

              {/* Base options */}
              <div className="bg-white rounded-3xl p-3.5 border border-stone-200">
                <span className="block text-[10px] text-blue-900 font-black mb-2 uppercase">Base Tea Flavor Formula</span>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'strawberry_milk', name: 'Strawberry Milk', color: 'bg-rose-200', desc: 'Pink berry milkshake' },
                    { id: 'classic_black', name: 'Classic Brown', color: 'bg-amber-700', desc: 'Earthy golden milk tea' },
                    { id: 'matcha_latte', name: 'Uji Matcha Milk', color: 'bg-emerald-200', desc: 'Fresh organic green tea' },
                    { id: 'taro_magic', name: 'Taro Purple Star', color: 'bg-purple-300', desc: 'Sweet dreamy taro mash' }
                  ].map((bs) => {
                    const isSelected = boba.baseType === bs.id;
                    return (
                      <button
                        key={bs.id}
                        onClick={() => { triggerTap(); setBoba(b => ({ ...b, baseType: bs.id as any })); }}
                        className={`p-2.5 rounded-xl text-left border flex flex-col transition-all ${
                          isSelected ? 'bg-blue-50 border-blue-400 scale-[1.02] shadow-sm' : 'bg-stone-50 border-stone-100'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${bs.color}`}></div>
                          <span className="text-[10px] text-stone-900 font-black">{bs.name}</span>
                        </div>
                        <span className="text-[8px] text-stone-500 mt-0.5">{bs.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Adjust sweetness and ice level meters */}
              <div className="bg-white rounded-3xl p-3 border border-stone-200 text-xs">
                <span className="block text-[10px] text-stone-600 font-black mb-2 uppercase">Adjust Drink Formulas</span>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-stone-50 p-2 rounded-xl border">
                    <span className="block text-[10px] font-black text-stone-800">Ice Options</span>
                    <div className="flex gap-1 mt-1 justify-around">
                      {['none', 'cool', 'normal'].map((opt) => (
                        <button
                          key={opt}
                          onClick={() => { triggerTap(); setBoba(b => ({ ...b, iceLevel: opt as any })); }}
                          className={`px-2 py-0.5 text-[8px] font-black rounded ${boba.iceLevel === opt ? 'bg-blue-400 text-white' : 'bg-stone-200'}`}
                        >
                          {opt.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="bg-stone-50 p-2 rounded-xl border">
                    <span className="block text-[10px] font-black text-stone-800">Sweet Syrup Levels</span>
                    <div className="flex gap-1 mt-1 justify-around">
                      {['low', 'half', 'sweet'].map((opt) => (
                        <button
                          key={opt}
                          onClick={() => { triggerTap(); setBoba(b => ({ ...b, sweetness: opt as any })); }}
                          className={`px-2 py-0.5 text-[8px] font-black rounded ${boba.sweetness === opt ? 'bg-blue-400 text-white' : 'bg-stone-200'}`}
                        >
                          {opt.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Flow action control */}
              <button
                onClick={() => setBoba(prev => ({ ...prev, step: 'shake' }))}
                className="w-full mt-auto bg-blue-400 text-blue-950 rounded-2xl py-3 border-2 border-blue-600 shadow-[0_4px_0_#2563eb] font-black text-xs tracking-wider flex items-center justify-center gap-1 active:scale-98"
              >
                Go to Shaker Cup! <ArrowRight className="w-4 h-4" />
              </button>

            </div>
          )}

          {/* --- BOBA STEP 2: SHAKER MINI GAME --- */}
          {boba.step === 'shake' && (
            <div className="flex-1 flex flex-col gap-3 animate-fadeIn">
              
              <div className="bg-[#FFFFF0] p-3 rounded-[1.5rem] border-2 border-amber-300 shadow-[0_4px_0_#EBC885] text-xs">
                <span className="font-extrabold text-amber-950 flex items-center gap-1">
                  <span>🌪️ Shake Shake Mixer!</span>
                </span>
                <p className="text-amber-800 font-bold mt-1 text-[11px]">
                  Rapidly tap the **SHAKE ME!** bubble button to mix our delicious milk shake tea base with organic sweet ice stardust cubes!
                </p>
              </div>

              {/* Shaker cup dynamic graphic representation */}
              <div className="flex-1 bg-white rounded-[2rem] border-2 border-[#A8C6DE] shadow-[0_5px_0_#A8C6DE] p-6 flex flex-col justify-center items-center relative min-h-[160px]">
                
                {/* Simulated tea mixer shaking bottle container */}
                <div 
                  className={`w-28 h-40 bg-zinc-200/80 border-4 border-zinc-400 rounded-3xl relative flex flex-col items-center justify-center shadow-lg transition-transform ${
                    shakeCount > 0 ? 'animate-bounce space-x-1 duration-100 rotate-6 translate-y-1' : ''
                  }`}
                >
                  {/* Cap */}
                  <div className="absolute -top-4 w-12 h-4 bg-zinc-400 rounded-t-lg" />

                  {/* Inside shaken tea liquid level */}
                  <div className="absolute bottom-1.5 inset-x-1 bg-blue-300 rounded-b-2xl h-24 overflow-hidden shadow-inner flex items-center justify-center">
                    <span className="text-white text-xs font-title font-black text-center animate-pulse drop-shadow">
                      {shakeCount >= 8 ? 'PERFECT MIX!' : 'SHAKING'}
                    </span>
                  </div>

                  {/* Shaker shaker ice bubbles represent */}
                  <div className="absolute top-1/2 left-1/2 translate-x-[-50%] translate-y-[-50%] text-2xl animate-spin-slow">
                    🧊
                  </div>

                </div>

                <div className="w-full max-w-[200px] mt-6 text-center">
                  <div className="text-xs font-black text-stone-600 mb-1">Shake Progress: {shakeCount}/8 taps</div>
                  <div className="h-3 bg-stone-100 rounded-full overflow-hidden border">
                    <div className="h-full bg-blue-400" style={{ width: `${(shakeCount / 8) * 100}%` }}></div>
                  </div>
                </div>

              </div>

              {/* Click button triggers shaking animation & count increase */}
              <button
                onClick={handleShakeBoba}
                disabled={shakeCount >= 8}
                className="w-full mt-auto bg-blue-400 hover:bg-blue-500 text-blue-950 py-3 rounded-2xl font-black text-sm border-2 border-blue-600 shadow-[0_4px_0_#2563eb] active:scale-95 transition-all text-center select-none"
              >
                🥤 SHAKE ME SWEET! (TAP!)
              </button>

            </div>
          )}

          {/* --- BOBA STEP 3: POUR / PEARLS TOPPING ASSEMBLE --- */}
          {boba.step === 'pour' && (
            <div className="flex-1 flex flex-col gap-3 animate-fadeIn">
              
              <div className="bg-[#FFF4F7] p-3 rounded-[1.5rem] border-2 border-pink-300 shadow-[0_4px_0_#F0ADC2] text-xs">
                <span className="font-extrabold text-[#9d174d] flex items-center gap-1">
                  <span>🧋 Choose Boba Pearls</span>
                </span>
                <p className="text-pink-800 font-bold mt-1 text-[11px]">
                  Pick wonderful rainbow stars, golden honey pearls, or classic chewy black brown boba pearls to put in our signature cup!
                </p>
              </div>

              {/* Pearl choices */}
              <div className="bg-white rounded-3xl p-3 border border-stone-200">
                <span className="block text-[10px] text-[#5d3249] font-black uppercase mb-2">Honey Pearl Topping Selection</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'tapioca', name: 'Classic Black Tapioca', emoji: '⚫' },
                    { id: 'golden', name: 'Golden Honey Pearls', emoji: '🟡' },
                    { id: 'rainbow_stars', name: 'Rainbow Star Pearls', emoji: '⭐' }
                  ].map((pl) => {
                    const isSelected = boba.pearls === pl.id;
                    return (
                      <button
                        key={pl.id}
                        onClick={() => { triggerTap(); setBoba(b => ({ ...b, pearls: pl.id as any })); }}
                        className={`p-2 rounded-xl border flex flex-col items-center gap-1 text-center transition-all ${
                          isSelected ? 'bg-blue-100 border-blue-400 font-black' : 'bg-stone-50 border-stone-100'
                        }`}
                      >
                        <span className="text-2xl">{pl.emoji}</span>
                        <span className="text-[8px] text-stone-800 leading-none">{pl.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Add whipped cream topper switch */}
              <div className="bg-white rounded-2xl p-3 border border-stone-200 flex items-center justify-between">
                <div>
                  <span className="text-xs font-black text-stone-800">Add Dollop Whipped Cream?</span>
                  <p className="text-[10px] text-stone-500 font-bold leading-normal">Adds a layer of rich cream toppings to the boba</p>
                </div>
                <button
                  onClick={() => { triggerTap(); setBoba(b => ({ ...b, whippedCream: !b.whippedCream })); }}
                  className={`px-4 py-1.5 rounded-full font-black text-xs transition-all ${
                    boba.whippedCream ? 'bg-green-400 text-white' : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {boba.whippedCream ? 'CREAM ON! 🍦' : 'NO CREAM'}
                </button>
              </div>

              {/* Continue */}
              <button
                onClick={() => setBoba(prev => ({ ...prev, step: 'decoration' }))}
                className="w-full mt-auto bg-blue-400 text-blue-950 rounded-2xl py-3 border-2 border-blue-600 shadow-[0_4px_0_#2563eb] font-black text-xs tracking-wider flex items-center justify-center gap-1 active:scale-98"
              >
                Straws & Ribbons! <ArrowRight className="w-4 h-4" />
              </button>

            </div>
          )}

          {/* --- BOBA STEP 4: ACCESSORIES DECORATION & STRAWS --- */}
          {boba.step === 'decoration' && (
            <div className="flex-1 flex flex-col gap-3 animate-fadeIn">
              
              <div className="bg-[#FFFFF0] p-3 rounded-[1.5rem] border-2 border-amber-300 shadow-[0_4px_0_#EBC885] text-xs">
                <span className="font-extrabold text-amber-950 flex items-center gap-1">
                  <span>🎨 Boba Accessories Booth</span>
                </span>
                <p className="text-amber-800 font-bold mt-1 text-[11px]">
                  Equip Hello Kitty's signature red bows, striped fancy straws, and custom toppings to complete this custom treat drink!
                </p>
              </div>

              {/* Choose Straw and bow decoration */}
              <div className="bg-white rounded-[2rem] border border-stone-200 p-3">
                <span className="block text-[10px] font-black text-stone-800 uppercase mb-2">Straw & Sticker Palette</span>
                <div className="flex justify-around gap-1">
                  {[
                    { id: 'ribbon_straw', emoji: '🎀', name: 'Kitty Red Bow' },
                    { id: 'star_straw', emoji: '⭐', name: 'Star Straw' },
                    { id: 'sprinkle_straw', emoji: '🧁', name: 'Sweet Sprinkle' },
                    { id: 'cherry_straw', emoji: '🍒', name: 'Cherry Topping' }
                  ].map((top) => {
                    const isSelected = boba.toppings.includes(top.id);
                    return (
                      <button
                        key={top.id}
                        onClick={() => {
                          triggerTap();
                          setBoba(b => {
                            const has = b.toppings.includes(top.id);
                            return {
                              ...b,
                              toppings: has ? b.toppings.filter(t => t !== top.id) : [...b.toppings, top.id]
                            };
                          });
                        }}
                        className={`p-2 rounded-xl border flex flex-col items-center gap-1 text-center transition-all ${
                          isSelected ? 'bg-blue-100 border-blue-400 font-black scale-105' : 'bg-stone-50 border-stone-100'
                        }`}
                      >
                        <span className="text-2xl">{top.emoji}</span>
                        <span className="text-[8px] text-stone-800 leading-none">{top.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Complete Boba beverage visual container panel */}
              <div className="flex-1 bg-white rounded-3xl p-4 border border-blue-200 shadow flex flex-col justify-center items-center min-h-[160px]">
                
                {/* Visual Boba shake cup */}
                <div className="w-24 h-40 relative border-4 border-blue-300 rounded-b-3xl rounded-t-md p-1 bg-gradient-to-b from-transparent to-blue-200/40 flex flex-col justify-end items-center shadow-lg">
                  
                  {/* Stripes Straw visual sticking out */}
                  <div className="absolute top-[-30px] right-6 w-3 h-32 bg-pink-300 border-l border-r border-[#ff738e] rotate-12 z-0">
                    <div className="absolute top-4 w-full h-2 bg-red-400 rotate-[-12deg]" />
                    <div className="absolute top-12 w-full h-2 bg-red-400 rotate-[-12deg]" />
                    <div className="absolute top-20 w-full h-2 bg-red-400 rotate-[-12deg]" />
                  </div>

                  {/* Whipped cream dome cover */}
                  {boba.whippedCream && (
                    <div className="absolute top-[-18px] w-20 h-10 bg-white rounded-t-full border-t border-stone-200 shadow z-10 flex items-center justify-center">
                      <span className="text-md">🍦</span>
                    </div>
                  )}

                  {/* The Liquid Base fill */}
                  <div 
                    className={`w-full ${
                      boba.baseType === 'classic_black' ? 'bg-amber-800/80' : 
                      boba.baseType === 'matcha_latte' ? 'bg-emerald-400/80' : 
                      boba.baseType === 'taro_magic' ? 'bg-purple-300/80' : 'bg-rose-300/80'
                    } rounded-b-2xl h-24 relative overflow-hidden flex flex-col items-center justify-end p-2`}
                  >
                    
                    {/* Floating boba black pearls drawn inside cup bottom */}
                    <div className="grid grid-cols-5 gap-1.5 w-full justify-items-center opacity-85 select-none animate-float">
                      {boba.pearls === 'tapioca' ? (
                        <>
                          <div className="w-2 h-2 rounded-full bg-zinc-900 border border-zinc-700 animate-bounce delay-100"></div>
                          <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 border border-zinc-700 animate-bounce delay-300"></div>
                          <div className="w-2 h-2 rounded-full bg-zinc-900 border border-zinc-700"></div>
                          <div className="w-3 h-3 rounded-full bg-zinc-900 border border-zinc-700 animate-bounce"></div>
                          <div className="w-2 h-2 rounded-full bg-zinc-900 border border-zinc-700 delay-500"></div>
                        </>
                      ) : boba.pearls === 'golden' ? (
                        <>
                          <div className="w-2 h-2 rounded-full bg-yellow-500 border border-yellow-700 animate-bounce delay-100"></div>
                          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500 border border-yellow-700 animate-bounce delay-300"></div>
                          <div className="w-2 h-2 rounded-full bg-yellow-500 border border-yellow-700"></div>
                          <div className="w-3 h-3 rounded-full bg-yellow-500 border border-yellow-700 animate-bounce"></div>
                          <div className="w-2 h-2 rounded-full bg-yellow-500 border border-yellow-700 delay-500"></div>
                        </>
                      ) : (
                        <>
                          <span className="text-[10px] animate-bounce delay-100">⭐</span>
                          <span className="text-[11px] animate-bounce delay-300">⭐</span>
                          <span className="text-[10px] animate-bounce">⭐</span>
                          <span className="text-[10px] delay-500">⭐</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Overlaid ribbon bow accessory badge on cup front */}
                  {boba.toppings.includes('ribbon_straw') && (
                    <div className="absolute top-1/2 left-1/2 translate-x-[-50%] translate-y-[-50%] text-3xl filter drop-shadow z-20 animate-pulse">
                      🎀
                    </div>
                  )}

                  {/* Extra custom sticker badges */}
                  <div className="absolute top-2 left-2 z-20 flex flex-col gap-1 pointer-events-none">
                    {boba.toppings.includes('star_straw') && <span className="text-[11px] drop-shadow">⭐</span>}
                    {boba.toppings.includes('cherry_straw') && <span className="text-[11px] drop-shadow">🍒</span>}
                    {boba.toppings.includes('sprinkle_straw') && <span className="text-[11px] drop-shadow">🧁</span>}
                  </div>

                </div>

                <div className="mt-4 bg-[#EDF7FF] border border-blue-300 px-3 py-1 rounded-full text-[10px] text-blue-700 font-extrabold">
                  {boba.iceLevel.toUpperCase()} ICE • {boba.sweetness.toUpperCase()} SWEET FORMULA
                </div>

              </div>

              {/* Complete build and serve to AI friends */}
              <button
                onClick={() => { triggerTap(); setBoba(prev => ({ ...prev, step: 'review' })); getAiTasteReview('boba'); }}
                className="w-full mt-auto bg-[#ff738e] text-white py-3 border-2 border-red-700 shadow-[0_4px_0_#9d174d] rounded-xl font-black text-xs flex items-center justify-center gap-1"
              >
                Serve Boba Drink to Friends! 🎁
              </button>

            </div>
          )}

          {/* --- BOBA STEP 5: AI REVIEW DISPLAY --- */}
          {boba.step === 'review' && (
            <div className="flex-1 flex flex-col gap-3 animate-fadeIn">
              {renderReviewComponent('boba', resetBobaMaker)}
            </div>
          )}

        </div>
      )}


      {/* --------------------- GAME MODULE: MY DREAM RECIPE JOURNAL --------------------- */}
      {mode === 'about' && (
        <div className="p-3 flex-1 flex flex-col gap-3 animate-fadeIn">
          
          <div className="flex items-center justify-between">
            <button 
              onClick={() => handleModeChange('home')}
              className="flex items-center gap-1.5 text-purple-600 font-bold bg-white px-3 py-1.5 rounded-full border border-purple-200 text-xs shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back Home
            </button>
            <span className="text-xs font-black text-purple-600 bg-purple-100 px-3 py-1 rounded-full uppercase tracking-wider">
               📔 Sweet Journal
            </span>
          </div>

          <div className="bg-[#F8F5FF] p-3 rounded-[1.5rem] border-2 border-purple-400 shadow-[0_4px_0_#A886DE] text-xs">
            <span className="font-extrabold text-[#5d3249] flex items-center gap-1">
              <span>📔 My Custom Pastry Creations Records</span>
            </span>
            <p className="text-purple-800 font-bold mt-1 text-[11px]">
              Every time you bake cakes, macarons, or milk tea, Hello Kitty & her friends write cute personalized letters in this book!
            </p>
          </div>

          {/* List of journal item bento cards */}
          <div className="flex-1 flex flex-col gap-3 overflow-y-auto max-h-[360px] pb-4">
            {journal.map((item) => (
              <div 
                key={item.id}
                className="bg-white p-3 rounded-[2rem] border-2 border-purple-200 shadow-[0_4px_0_#e8dbfc] relative hover:bg-purple-50/20 duration-150 transition-colors"
              >
                {/* Stamp badge in top right corner */}
                <div className="absolute top-2 right-2 w-10 h-10 rounded-full bg-rose-100 border border-pink-300 flex items-center justify-center rotate-12 text-sm font-black shadow-inner">
                  💯❤️
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="text-3xl p-1.5 bg-purple-100 rounded-2xl border border-purple-200 shrink-0">
                    {item.imageRepresentation}
                  </div>
                  <div>
                    <span className="block text-xs font-black text-[#5d3249] leading-tight pr-6">{item.title}</span>
                    <span className="block text-[8px] font-bold text-stone-400">{item.date} • {item.details}</span>
                  </div>
                </div>

                {/* Review quotes */}
                <div className="mt-2.5 bg-pink-50/50 rounded-2xl p-2.5 text-rose-950 text-[10px] font-bold leading-normal border border-pink-100">
                  <div className="flex items-center gap-1 mb-1.5">
                    <span className="w-2 h-2 rounded-full bg-pink-550 inline-block">●</span>
                    <span className="text-pink-600 font-black">Letter from {item.reviewer || 'Hello Kitty'}</span>
                    <div className="ml-auto text-yellow-500">
                      {Array.from({ length: item.rating }).map((_, i) => <span key={i}>❤️</span>)}
                    </div>
                  </div>
                  &ldquo;{item.letter}&rdquo;
                </div>

              </div>
            ))}
          </div>

          {/* Stamp board collection showcase */}
          <div className="bg-white rounded-[2rem] p-3 border-2 border-[#C0A8DE] shadow-[0_4px_0_#C0A8DE] text-center mt-auto shrink-0">
            <span className="block text-[9px] font-black text-purple-900 uppercase tracking-widest mb-1.5">🍰 Sanrio Bakery Friends Stamps</span>
            <div className="flex justify-around">
              {[
                { name: 'Hello Kitty', checked: true, code: '🐱' },
                { name: 'My Melody', checked: true, code: '🐰' },
                { name: 'Cinnamoroll', checked: false, code: '🐶' },
                { name: 'Pompompurin', checked: true, code: '🍮' },
                { name: 'Kuromi', checked: false, code: '😈' }
              ].map((fr, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-lg border-2 ${
                    fr.checked ? 'bg-amber-50 border-pink-400 grayscale-0 opacity-100 scale-105' : 'bg-stone-100 border-stone-200 grayscale opacity-40'
                  }`}>
                    {fr.code}
                  </div>
                  <span className="text-[7px] font-black mt-1 text-purple-700 leading-none">{fr.name}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </PhoneContainer>
  );

  // Reusable sub-component inside App code structure to render review and stamp outputs cleanly
  function renderReviewComponent(type: 'cake' | 'macaron' | 'boba', handleResetAction: () => void) {
    return (
      <div className="flex-1 flex flex-col gap-3 animate-fadeIn justify-center shrink-0">
        
        {isAiLoading ? (
          <div className="bg-white border-2 border-pink-400 rounded-3xl p-6 text-center shadow flex flex-col items-center justify-center gap-4 py-12 flex-1">
            {/* Spinning cute chef hat loader */}
            <div className="w-16 h-16 bg-pink-100 border border-pink-200 rounded-full flex items-center justify-center animate-spin">
              <ChefHat className="w-8 h-8 text-pink-500" />
            </div>
            <div>
              <h4 className="text-md font-black text-pink-700 animate-pulse">Wait, baking sweet stardust...</h4>
              <p className="text-stone-500 font-bold text-[10px] mt-1.5 animate-bounce">
                Hello Kitty is looking closely at your toppings, sniffing the vanilla cream, and polishing her evaluation stamp of love! 🍰🌸
              </p>
            </div>
          </div>
        ) : currentReview ? (
          <div className="flex-1 flex flex-col gap-3">
            
            {/* Stamp evaluation title card */}
            <div className="bg-white rounded-[2rem] p-4 border-2 border-pink-400 shadow-[0_5px_0_#F0ADC2] text-center relative overflow-hidden bg-[radial-gradient(#fff5f7_1.5px,transparent_1.5px)] [background-size:12px_12px]">
              
              <div className="absolute top-2 right-2 rotate-12 bg-green-400 border-2 border-green-700 shadow-md text-[10px] text-white font-black px-2.5 py-1 rounded-full">
                APPROVED! 💝
              </div>

              <div className="w-14 h-14 bg-pink-100 rounded-full flex items-center justify-center text-3xl mx-auto shadow-inner mb-2.5">
                {currentReview.reviewer === 'Cinnamoroll' ? '🐶' : currentReview.reviewer === 'My Melody' ? '🐰' : currentReview.reviewer === 'Pompompurin' ? '🍮' : currentReview.reviewer === 'Kuromi' ? '😈' : '🐱'}
              </div>

              <span className="text-[10px] bg-pink-100 text-pink-700 font-black px-3 py-0.5 rounded-full uppercase tracking-widest">
                Pastry Reviewer: {currentReview.reviewer || 'Hello Kitty'}
              </span>

              {/* Heart Scores */}
              <div className="flex justify-center gap-1.5 mt-2">
                {Array.from({ length: currentReview.rating || 5 }).map((_, i) => (
                  <Heart key={i} className="w-5 h-5 text-rose-500 fill-rose-500 animate-bounce transition-transform duration-200" />
                ))}
              </div>

              {/* Slogan */}
              <div className="mt-3 text-rose-800 text-xs font-black italic">
                &ldquo;{currentReview.celebrationSlogan}&rdquo;
              </div>

            </div>

            {/* Letter content */}
            <div className="bg-[#FFFDF0] rounded-3xl p-4 border-2 border-amber-300 shadow-md flex-1 flex flex-col">
              <span className="text-[10px] text-amber-600 font-black block mb-2 uppercase border-b pb-1 border-amber-200">
                🎀 Letter Sent via Sweet OS
              </span>

              <p className="text-[11px] font-bold text-amber-900 leading-relaxed italic flex-1">
                {currentReview.personalLetter}
              </p>

              <div className="bg-white/80 p-2 border border-amber-200 rounded-2xl text-[10px] text-stone-700 font-bold leading-normal mt-3">
                <span className="text-amber-700 font-extrabold block">🍰 Taste Feedback:</span>
                {currentReview.tasteReview}
              </div>
            </div>

            {/* Action complete button */}
            <div className="flex gap-2.5 shrink-0">
              <button
                onClick={handleResetAction}
                className="flex-1 bg-white border border-stone-300 py-3 rounded-xl font-bold text-xs text-stone-600 hover:bg-stone-50"
              >
                Bake Another One!
              </button>
              <button
                onClick={() => handleModeChange('about')}
                className="flex-1 bg-pink-500 text-white rounded-xl py-3 border-2 border-pink-700 shadow-[0_4px_0_#9d174d] font-black text-xs"
              >
                Check Recipe Book
              </button>
            </div>

          </div>
        ) : (
          <div className="bg-white border-2 border-red-400 rounded-3xl p-6 text-center shadow flex flex-col items-center justify-center gap-4 py-12 flex-1">
             <Heart className="w-12 h-12 text-red-500 fill-red-400 animate-bounce" />
             <div>
               <h4 className="text-md font-black text-stone-700">Oops, something went wrong taste-testing!</h4>
               <p className="text-stone-500 font-bold text-[10px] mt-1.5">
                 Our oven was too cold to read your stardust batter! Let's clear the tray and try again.
               </p>
             </div>
             <button
               onClick={handleResetAction}
               className="bg-pink-500 text-white font-black text-xs px-6 py-2.5 rounded-xl border border-pink-700 shadow"
             >
               Go to Start
             </button>
          </div>
        )}

      </div>
    );
  }
}
