import React, { useState, useEffect } from 'react';
import { Shield, Sparkles, Check, Heart, Swords, Award } from 'lucide-react';

interface HeroAnimationProps {
  issueType: string;
  imageUrl: string;
  xpEarned: number;
  department: string;
  impactScore: number;
  onComplete: () => void;
}

type HeroType = 'road_ranger' | 'cleanliness_champion' | 'water_guardian' | 'infra_defender';

interface BattleMove {
  name: string;
  type: 'Heavy' | 'Special' | 'Physical' | 'Utility';
  damage: number;
  description: string;
}

const HERO_MOVES: Record<HeroType, BattleMove[]> = {
  road_ranger: [
    { name: 'Pothole Sledgehammer', type: 'Heavy', damage: 35, description: 'Deals heavy blunt damage to the asphalt void.' },
    { name: 'Rapid Asphalt Pour', type: 'Special', damage: 45, description: 'Pours premium mixture to seal the rift.' },
    { name: 'Steamroller Overdrive', type: 'Physical', damage: 30, description: 'Charges forward, flattening the bumpy terrain.' },
    { name: 'Ranger Guard', type: 'Utility', damage: 0, description: 'Raises a high-visibility barricade (Heals 25 HP).' },
  ],
  cleanliness_champion: [
    { name: 'Quantum Broom Sweep', type: 'Physical', damage: 30, description: 'Vigorously sweeps away toxic litter particulates.' },
    { name: 'Cyclone Vacuum Blast', type: 'Special', damage: 45, description: 'Sucks up sanitation leaks into a compressed core.' },
    { name: 'Disinfectant Fusion Spray', type: 'Special', damage: 35, description: 'Sprays a sanitizing mist that dissolves filth.' },
    { name: 'Recycle Shield', type: 'Utility', damage: 0, description: 'Constructs an eco-barrier from recycled carbon (Heals 25 HP).' },
  ],
  water_guardian: [
    { name: 'Hydro-Wrench Strike', type: 'Physical', damage: 30, description: 'Secures loose piping with a heavy-duty wrench.' },
    { name: 'Pipe Seal Fusion Blast', type: 'Special', damage: 45, description: 'Launches a jet of fast-drying aqua resin.' },
    { name: 'Tidal Flush Wave', type: 'Special', damage: 35, description: 'Pressurized clean water clears drain silt.' },
    { name: 'Aquatic Shield', type: 'Utility', damage: 0, description: 'Protective water bubble (Heals 25 HP).' },
  ],
  infra_defender: [
    { name: 'Tension Cable Hook', type: 'Physical', damage: 30, description: 'Lashes structural cables to stabilize elements.' },
    { name: 'Safety Restore Grid', type: 'Special', damage: 45, description: 'Projects digital forcefields to contain hazards.' },
    { name: 'High-Voltage Arc Seal', type: 'Special', damage: 35, description: 'Fuses broken wiring with electrical discharge.' },
    { name: 'Safety Barricade', type: 'Utility', damage: 0, description: 'Scaffolding and warning cones (Heals 25 HP).' },
  ],
};

const MONSTER_MOVES = [
  { name: 'Substandard Concrete Leak', damage: 12 },
  { name: 'Pavement Erosion Spit', damage: 15 },
  { name: 'Negligence Fog', damage: 10 },
  { name: 'Bureaucratic Delay Ray', damage: 18 },
];

export default function HeroAnimation({
  issueType,
  imageUrl,
  xpEarned,
  department,
  impactScore,
  onComplete
}: HeroAnimationProps) {
  const [step, setStep] = useState<number>(0); // 0: Enter, 1: Combat, 4: Repaired, 5: Summary
  const [heroHp, setHeroHp] = useState<number>(100);
  const [monsterHp, setMonsterHp] = useState<number>(100);
  const [activeMenu, setActiveMenu] = useState<'main' | 'fight'>('main');
  const [battleLog, setBattleLog] = useState<string>('');
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [attacker, setAttacker] = useState<'hero' | 'monster' | 'none'>('none');

  // Identify appropriate hero based on issue type
  const getHeroInfo = (type: string): { key: HeroType; name: string; action: string; color: string } => {
    const t = type.toLowerCase();
    if (t.includes('pothole') || t.includes('road') || t.includes('footpath') || t.includes('manhole')) {
      return {
        key: 'road_ranger',
        name: 'Road Ranger',
        action: 'Repair Hammer Strike!',
        color: 'from-amber-500 to-orange-600'
      };
    }
    if (t.includes('garbage') || t.includes('dumping') || t.includes('waste')) {
      return {
        key: 'cleanliness_champion',
        name: 'Cleanliness Champion',
        action: 'Quantum Cleanup Sweep!',
        color: 'from-emerald-400 to-teal-600'
      };
    }
    if (t.includes('water') || t.includes('leak') || t.includes('sewage') || t.includes('drain')) {
      return {
        key: 'water_guardian',
        name: 'Water Guardian',
        action: 'Pipe Seal Fusion Blast!',
        color: 'from-blue-400 to-cyan-600'
      };
    }
    return {
      key: 'infra_defender',
      name: 'Infrastructure Defender',
      action: 'Safety Restore Grid!',
      color: 'from-violet-500 to-purple-600'
    };
  };

  const hero = getHeroInfo(issueType);

  // Label the target monster based on category
  const getMonsterLabel = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('pothole') || t.includes('road')) return 'Asphalt Pavement Void';
    if (t.includes('garbage') || t.includes('dumping')) return 'Sanitation Leak Accumulator';
    if (t.includes('water') || t.includes('leak')) return 'Hydraulic Pipe Fracture';
    if (t.includes('streetlight')) return 'Local Dark-Zone Void';
    if (t.includes('drain')) return 'Silt Grid Blockade';
    return 'Hyperlocal Infrastructure Threat';
  };

  const monsterName = getMonsterLabel(issueType);

  // Synthesize retro sounds
  const playSound = (type: 'attack' | 'damage' | 'heal' | 'victory') => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      if (type === 'attack') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } else if (type === 'damage') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(30, ctx.currentTime + 0.25);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      } else if (type === 'heal') {
        const now = ctx.currentTime;
        const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
        notes.forEach((freq, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = 'sine';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.08, now + index * 0.08 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.08 + 0.15);
          osc.start(now + index * 0.08);
          osc.stop(now + index * 0.08 + 0.15);
        });
      } else if (type === 'victory') {
        const now = ctx.currentTime;
        const notes = [523.25, 523.25, 523.25, 523.25, 659.25, 587.33, 659.25, 783.99]; // C5, C5, C5, C5, E5, D5, E5, G5
        const durations = [0.1, 0.1, 0.1, 0.2, 0.15, 0.15, 0.15, 0.4];
        let accumulatedTime = 0;
        notes.forEach((freq, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = 'square';
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0, now + accumulatedTime);
          gain.gain.linearRampToValueAtTime(0.05, now + accumulatedTime + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + accumulatedTime + durations[index]);
          osc.start(now + accumulatedTime);
          osc.stop(now + accumulatedTime + durations[index]);
          accumulatedTime += durations[index] * 1.1;
        });
      }
    } catch (e) {
      console.warn('Audio synthesis failed:', e);
    }
  };

  // Run the quick mount transition
  useEffect(() => {
    setBattleLog(`A wild ${monsterName} appeared in the neighborhood!`);
    const t = setTimeout(() => {
      setStep(1);
      setBattleLog(`What will ${hero.name} do?`);
    }, 1200);

    return () => clearTimeout(t);
  }, [monsterName, hero.name]);

  const handleHeroAttack = (move: BattleMove) => {
    if (isAnimating || monsterHp <= 0 || heroHp <= 0) return;

    setIsAnimating(true);
    setActiveMenu('main');

    // 1. Play attack sound
    playSound(move.damage > 0 ? 'attack' : 'heal');

    // 2. Animate Hero lunging
    setAttacker('hero');

    // 3. Set attack log
    setBattleLog(`${hero.name} used ${move.name}!`);

    setTimeout(() => {
      // 4. Deal damage / apply healing
      if (move.damage > 0) {
        const damage = move.damage;
        const nextMonsterHp = Math.max(0, monsterHp - damage);
        setMonsterHp(nextMonsterHp);
        setBattleLog(`${hero.name} dealt ${damage} damage to ${monsterName}!`);
        playSound('damage');

        // Check victory
        if (nextMonsterHp <= 0) {
          setTimeout(() => {
            setBattleLog(`${monsterName} fainted! The municipal anomaly is cleared!`);
            playSound('victory');
            setAttacker('none');

            setTimeout(() => {
              setStep(4); // Trigger HEALED green overlay
              setTimeout(() => {
                setStep(5); // Show rewards debrief summary screen
              }, 1600);
            }, 1200);
          }, 1200);
          return;
        }
      } else {
        // Healing move
        setHeroHp(prev => Math.min(100, prev + 25));
        setBattleLog(`${hero.name} initiated self-repair systems and recovered 25 HP!`);
      }

      // 5. Enemy Turn counters after 1.5s
      setTimeout(() => {
        setAttacker('monster');
        const monsterMove = MONSTER_MOVES[Math.floor(Math.random() * MONSTER_MOVES.length)];
        setBattleLog(`${monsterName} countered with ${monsterMove.name}!`);
        playSound('damage');

        setTimeout(() => {
          // Deal safe damage so hero never faints
          setHeroHp(prev => Math.max(1, prev - monsterMove.damage));
          setBattleLog(`${monsterName} dealt ${monsterMove.damage} damage to ${hero.name}!`);

          setTimeout(() => {
            setAttacker('none');
            setIsAnimating(false);
            setBattleLog(`What will ${hero.name} do?`);
          }, 1200);
        }, 1000);
      }, 1500);

    }, 1000);
  };

  // Helper SVG avatars so we have beautiful lightweight graphics
  const renderHeroSVG = (key: HeroType) => {
    switch (key) {
      case 'road_ranger':
        return (
          <svg className="w-28 h-28 drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" viewBox="0 0 100 100" fill="none">
            {/* Cape */}
            <path d="M20 75 L30 40 L50 40 L60 75 Z" fill="#b91c1c" />
            {/* Body */}
            <circle cx="50" cy="35" r="12" fill="#d97706" /> {/* Helmet */}
            <path d="M50 25 L45 15 L55 15 Z" fill="#1e293b" /> {/* Helmet Horn */}
            <rect x="42" y="10" width="16" height="6" rx="2" fill="#f59e0b" /> {/* Goggles */}
            <rect x="38" y="47" width="24" height="25" rx="4" fill="#334155" /> {/* Torso Armor */}
            <rect x="44" y="52" width="12" height="15" fill="#f59e0b" rx="2" /> {/* Chest Badge */}
            {/* Belt */}
            <rect x="37" y="72" width="26" height="5" fill="#1e293b" />
            <circle cx="50" cy="74.5" r="4" fill="#f59e0b" />
            {/* Heavy Repair Hammer */}
            <g transform="translate(15, 25) rotate(-15)">
              <rect x="2" y="15" width="6" height="40" rx="2" fill="#64748b" />
              <rect x="-6" y="5" width="22" height="12" rx="3" fill="#f59e0b" stroke="#1e293b" strokeWidth="2" />
              <circle cx="5" cy="11" r="2" fill="#fff" />
            </g>
          </svg>
        );
      case 'cleanliness_champion':
        return (
          <svg className="w-28 h-28 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]" viewBox="0 0 100 100" fill="none">
            {/* Flying Wind Aura */}
            <circle cx="50" cy="50" r="40" stroke="rgba(16,185,129,0.15)" strokeWidth="1" strokeDasharray="5 5" />
            {/* Cape */}
            <path d="M15 80 L35 45 L50 45 L45 85 Z" fill="#059669" />
            {/* Body Suit */}
            <circle cx="50" cy="35" r="11" fill="#10b981" /> {/* Glowing Hood */}
            <path d="M44 32 L50 23 L56 32 Z" fill="#fff" /> {/* Star Emblem on Hood */}
            <rect x="38" y="46" width="24" height="26" rx="6" fill="#0f172a" stroke="#10b981" strokeWidth="2" /> {/* Cyber suit */}
            {/* Quantum Cleanup Gun / Sweep Broom */}
            <g transform="translate(68, 30) rotate(25)">
              <line x1="0" y1="0" x2="0" y2="45" stroke="#10b981" strokeWidth="4" />
              <path d="M-10 45 L10 45 L15 60 L-15 60 Z" fill="#f59e0b" />
              <line x1="-5" y1="52" x2="-5" y2="58" stroke="#fff" strokeWidth="1" />
              <line x1="5" y1="52" x2="5" y2="58" stroke="#fff" strokeWidth="1" />
            </g>
          </svg>
        );
      case 'water_guardian':
        return (
          <svg className="w-28 h-28 drop-shadow-[0_0_15px_rgba(96,165,250,0.5)]" viewBox="0 0 100 100" fill="none">
            {/* Cape */}
            <path d="M22 80 L28 40 L50 40 L52 82 Z" fill="#1d4ed8" />
            {/* Crown and Helmet */}
            <circle cx="50" cy="35" r="12" fill="#3b82f6" />
            <path d="M42 27 L45 15 L50 20 L55 15 L58 27 Z" fill="#f59e0b" /> {/* Trident Crown */}
            {/* Body */}
            <rect x="38" y="47" width="24" height="24" rx="5" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="2" />
            {/* Aqua Shield */}
            <path d="M18 45 C18 45, 30 40, 32 55 C32 65, 22 75, 18 75 Z" fill="#60a5fa" fillOpacity="0.4" stroke="#60a5fa" strokeWidth="1.5" />
            {/* Pipe Blast Lance */}
            <g transform="translate(62, 28) rotate(-10)">
              <rect x="2" y="10" width="5" height="42" fill="#94a3b8" />
              <polygon points="4,2 10,12 -2,12" fill="#3b82f6" />
              <polygon points="4,-4 7,4 1,4" fill="#60a5fa" />
            </g>
          </svg>
        );
      case 'infra_defender':
        return (
          <svg className="w-28 h-28 drop-shadow-[0_0_15px_rgba(139,92,246,0.5)]" viewBox="0 0 100 100" fill="none">
            {/* Background energy ring */}
            <circle cx="50" cy="50" r="38" stroke="rgba(139,92,246,0.2)" strokeWidth="2" />
            {/* Visor & Helmet */}
            <circle cx="50" cy="34" r="12" fill="#6d28d9" />
            <rect x="42" y="31" width="16" height="5" rx="1" fill="#a78bfa" /> {/* Cyber Visor */}
            <line x1="42" y1="33" x2="58" y2="33" stroke="#fff" strokeWidth="1" />
            {/* Body suit */}
            <rect x="38" y="46" width="24" height="26" rx="3" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="2" />
            {/* Sparkle symbols on chest */}
            <path d="M47 52 L50 55 L47 58 L44 55 Z" fill="#a78bfa" />
            {/* Lighting staff */}
            <g transform="translate(66, 25) rotate(15)">
              <rect x="0" y="10" width="4" height="45" fill="#475569" />
              {/* Lightning zigzag */}
              <polygon points="2,8 -6,22 4,22 -4,36 12,18 2,18" fill="#f59e0b" />
            </g>
          </svg>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/95 flex flex-col items-center justify-center p-4 backdrop-blur-md">
      
      {/* ARENA CONTAINER */}
      <div className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col items-center">
        
        {/* Cyber Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:32px_32px] opacity-10 pointer-events-none" />
        
        {/* HEADER BATTLE STATE */}
        {step < 5 ? (
          <div className="text-center mb-6 z-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-widest text-cyan-400 bg-cyan-950/50 border border-cyan-800 px-3 py-1 rounded-full">
              <Swords size={12} className="animate-spin" /> Hyperlocal Battle Protocol Active
            </span>
            <h2 className="text-xl font-black text-white mt-2 tracking-tight uppercase">
              {hero.name} <span className="text-red-500 font-mono">VS</span> {monsterName}
            </h2>
          </div>
        ) : (
          <div className="text-center mb-6 z-10 animate-fade-in">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/50 border border-emerald-800 px-3 py-1 rounded-full">
              <Award size={12} /> MISSION COMPLETE // THREAT CONTAINED
            </span>
            <h2 className="text-2xl font-black text-white mt-2 tracking-tight uppercase">
              Civic Infrastructure Healed!
            </h2>
          </div>
        )}

        {/* BATTLE LOADING STEP 0 */}
        {step === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[300px] gap-4 z-10 animate-pulse text-center">
            <Swords className="h-16 w-16 text-red-500 animate-spin" />
            <h3 className="text-lg font-mono font-black uppercase text-neutral-300">ENGAGING CIVIC ANOMALY...</h3>
            <p className="text-xs text-neutral-500 font-mono">STANDBY FOR GRID SYNCHRONIZATION</p>
          </div>
        )}

        {/* ACTIVE COMBAT VIEWS */}
        {(step === 1 || step === 4) && (
          <div className="w-full flex flex-col gap-4 z-10 animate-fade-in">
            {/* HP Status Row */}
            <div className="grid grid-cols-2 gap-4 w-full">
              {/* Hero Status Bar */}
              <div className="bg-neutral-950/80 border border-neutral-800 rounded-2xl p-3 shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-cyan-950 text-cyan-400 font-mono text-[8px] font-black uppercase px-2 py-0.5 rounded-bl">
                  LV. 50 HERO
                </div>
                <div className="flex justify-between items-baseline mb-1">
                  <span className={`text-xs font-black bg-gradient-to-r ${hero.color} bg-clip-text text-transparent uppercase tracking-wider`}>
                    {hero.name}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-neutral-400">
                    HP {heroHp}/100
                  </span>
                </div>
                <div className="w-full h-2 bg-neutral-900 rounded-full overflow-hidden border border-neutral-800">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      heroHp > 50 ? 'bg-gradient-to-r from-emerald-500 to-green-400' :
                      heroHp > 20 ? 'bg-gradient-to-r from-yellow-500 to-amber-400' :
                      'bg-gradient-to-r from-red-600 to-rose-500'
                    }`}
                    style={{ width: `${heroHp}%` }}
                  />
                </div>
              </div>

              {/* Anomaly Status Bar */}
              <div className="bg-neutral-950/80 border border-neutral-800 rounded-2xl p-3 shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-red-950 text-red-400 font-mono text-[8px] font-black uppercase px-2 py-0.5 rounded-bl">
                  LV. CIVIC
                </div>
                <div className="flex justify-between items-baseline mb-1">
                  <span className="text-xs font-black text-red-400 uppercase tracking-wider">
                    {monsterName}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-neutral-400">
                    HP {monsterHp}/100
                  </span>
                </div>
                <div className="w-full h-2 bg-neutral-900 rounded-full overflow-hidden border border-neutral-800">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      monsterHp > 50 ? 'bg-gradient-to-r from-red-500 to-rose-400' :
                      monsterHp > 20 ? 'bg-gradient-to-r from-orange-500 to-yellow-400' :
                      'bg-gradient-to-r from-red-800 to-red-600'
                    }`}
                    style={{ width: `${monsterHp}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Active Visual Sprites Panel */}
            <div className="w-full flex items-center justify-between min-h-[190px] bg-neutral-950/40 border border-neutral-800/40 rounded-3xl p-4 relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] bg-[size:16px_16px] opacity-20 pointer-events-none" />

              {/* HERO SIDE */}
              <div className={`flex flex-col items-center justify-center flex-1 transition-all duration-300 ${
                attacker === 'hero' ? 'translate-x-12 scale-110 z-20' : 
                attacker === 'monster' ? 'animate-shake' : 'translate-x-0'
              }`}>
                <div className="relative">
                  {renderHeroSVG(hero.key)}
                  {attacker === 'hero' && (
                    <div className="absolute inset-0 bg-cyan-500/20 rounded-full blur-xl animate-pulse" />
                  )}
                </div>
                <span className="mt-2 text-[10px] font-bold font-mono text-neutral-400 uppercase tracking-widest">
                  COMMANDER
                </span>
              </div>

              {/* VS MID SECTOR */}
              <div className="flex flex-col items-center justify-center px-4">
                <div className="w-10 h-10 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center text-xs font-black text-red-500 shadow-inner">
                  VS
                </div>
              </div>

              {/* ANOMALY TARGET SIDE */}
              <div className={`flex flex-col items-center justify-center flex-1 transition-all duration-300 ${
                attacker === 'monster' ? '-translate-x-12 scale-110 z-20' : 
                attacker === 'hero' ? 'animate-shake' : 'translate-x-0'
              }`}>
                <div className={`w-28 h-28 rounded-2xl overflow-hidden border-2 relative shadow-lg ${
                  attacker === 'hero' ? 'border-red-500 bg-red-950/40' : 
                  step === 4 ? 'border-green-500' : 'border-neutral-700'
                }`}>
                  <img
                    src={imageUrl}
                    alt="civic anomaly"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />

                  {/* Damage Flash overlay */}
                  {attacker === 'hero' && (
                    <div className="absolute inset-0 bg-red-600/50 flex items-center justify-center animate-pulse">
                      <Swords className="text-white h-10 w-10 animate-bounce" />
                    </div>
                  )}

                  {/* Healed victory overlay */}
                  {step === 4 && (
                    <div className="absolute inset-0 bg-emerald-500/40 backdrop-blur-[1px] flex flex-col items-center justify-center animate-fade-in">
                      <div className="bg-emerald-500 rounded-full p-1 text-neutral-950">
                        <Check className="h-6 w-6 stroke-[3]" />
                      </div>
                      <span className="text-[9px] font-black font-mono text-white tracking-widest mt-1 bg-neutral-900/90 px-1.5 py-0.5 rounded">
                        CONTAINED
                      </span>
                    </div>
                  )}
                </div>
                <span className="mt-2 text-[10px] font-bold font-mono text-neutral-400 uppercase tracking-widest">
                  ANOMALY
                </span>
              </div>
            </div>

            {/* RETRO DIALOGUE & ACTION GRID */}
            <div className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl p-4 shadow-xl flex flex-col gap-3 min-h-[120px] justify-between relative">
              {/* Battle Dialogue Logs */}
              <div className="text-sm font-mono text-white flex items-start gap-2 h-10 overflow-y-auto">
                <span className="text-cyan-500 font-bold animate-pulse">&gt;</span>
                <p className="leading-tight text-neutral-200">{battleLog}</p>
              </div>

              {/* Action Buttons */}
              {!isAnimating && step === 1 && (
                <div className="border-t border-neutral-800/60 pt-3 animate-fade-in">
                  {activeMenu === 'main' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          playSound('heal');
                          setActiveMenu('fight');
                        }}
                        className="py-2.5 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5"
                      >
                        <Swords size={14} /> FIGHT
                      </button>
                      <button
                        onClick={() => {
                          playSound('heal');
                          setBattleLog("You checked your backpack... only civic sensors and reporting forms found!");
                        }}
                        className="py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 font-black text-xs uppercase tracking-widest rounded-xl transition-all"
                      >
                        BAG
                      </button>
                      <button
                        onClick={() => {
                          playSound('heal');
                          setBattleLog(`${hero.name} (LV. 50). Specialty: Repairing municipal hazards using citizen power!`);
                        }}
                        className="py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 font-black text-xs uppercase tracking-widest rounded-xl transition-all"
                      >
                        STATS
                      </button>
                      <button
                        onClick={() => {
                          playSound('damage');
                          setBattleLog("Civic Heroes never run from municipal infrastructure hazards!");
                        }}
                        className="py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 font-black text-xs uppercase tracking-widest rounded-xl transition-all"
                      >
                        RUN
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <div className="grid grid-cols-2 gap-2">
                        {HERO_MOVES[hero.key].map((move, i) => (
                          <button
                            key={i}
                            onClick={() => handleHeroAttack(move)}
                            className="p-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800/80 rounded-xl transition-all text-left group flex flex-col justify-between"
                          >
                            <div className="flex justify-between items-center w-full">
                              <span className="text-xs font-black text-white group-hover:text-cyan-400 transition-colors uppercase font-mono">
                                {move.name}
                              </span>
                              <span className="text-[8px] font-mono px-1.5 py-0.5 bg-neutral-800 text-neutral-400 rounded uppercase">
                                {move.type}
                              </span>
                            </div>
                            <span className="text-[9px] text-neutral-400 mt-1 line-clamp-1 font-mono">
                              {move.description}
                            </span>
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => {
                          playSound('heal');
                          setActiveMenu('main');
                        }}
                        className="w-full py-1.5 bg-neutral-900 hover:bg-neutral-800 text-[10px] font-mono text-neutral-400 uppercase tracking-wider rounded-lg border border-neutral-800 mt-1"
                      >
                        &lt; Back to Options
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* REPAIR SUMMARY DEBRIEF (Step 5) */}
        {step === 5 && (
          <div className="w-full max-w-md bg-neutral-950/80 border border-neutral-800 rounded-2xl p-5 flex flex-col gap-4 animate-fade-in z-20">
            <div className="flex items-center gap-3 bg-emerald-950/50 border border-emerald-800/40 p-3 rounded-xl">
              <div className="bg-emerald-500 rounded-full p-1.5 text-neutral-950">
                <Check className="h-5 w-5 stroke-[3]" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-white uppercase tracking-wider">CIVIC ISSUE REPORTED SUCCESSFULLY</h4>
                <p className="text-[11px] text-emerald-400">In-system anomaly fully contained and documented.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-neutral-900/95 p-3 rounded-xl border border-neutral-800/60">
                <span className="text-neutral-400 text-[10px] block font-mono">Assigned Department:</span>
                <span className="text-white font-extrabold mt-1 block leading-tight">{department}</span>
              </div>
              <div className="bg-neutral-900/95 p-3 rounded-xl border border-neutral-800/60">
                <span className="text-neutral-400 text-[10px] block font-mono">Civic Issue Area:</span>
                <span className="text-white font-extrabold mt-1 block capitalize leading-tight">{issueType}</span>
              </div>
              <div className="bg-neutral-900/95 p-3 rounded-xl border border-neutral-800/60 flex flex-col justify-between">
                <div>
                  <span className="text-neutral-400 text-[10px] block font-mono">Hero Mode Bonus XP:</span>
                  <span className="text-yellow-400 text-base font-black flex items-center gap-1 mt-1 font-mono">
                    +{xpEarned} <Sparkles size={14} />
                  </span>
                </div>
                <span className="text-[8px] text-amber-500/80 font-bold uppercase tracking-wider font-mono">+20XP mode bonus added!</span>
              </div>
              <div className="bg-neutral-900/95 p-3 rounded-xl border border-neutral-800/60">
                <span className="text-neutral-400 text-[10px] block font-mono">Community Impact:</span>
                <span className="text-emerald-400 text-base font-black block font-mono">+{impactScore} pts</span>
                <span className="text-[8px] text-emerald-500/80 font-bold uppercase tracking-wider font-mono">Protected SF Citizens!</span>
              </div>
            </div>

            <div className="bg-neutral-900/50 p-3 rounded-xl border border-neutral-800 text-[11px] leading-relaxed">
              <span className="text-[9px] uppercase tracking-wider text-emerald-400 font-mono font-black block mb-1">
                🤖 Gemini Resolution Agent Intel:
              </span>
              <p className="text-neutral-300">
                Your report has been merged into our predictive civic spatial index. A formal resolution plan has been dispatched to the authorities.
              </p>
            </div>

            <button
              onClick={onComplete}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-neutral-950 font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg"
            >
              Claim Rewards & Close Arena
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
