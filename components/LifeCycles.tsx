
import React, { useState, useEffect } from 'react';
import { Repeat, Moon, Flame, Zap, Droplets, Heart, Brain, Sun, Sparkles, ChevronRight, ShieldCheck, Calendar, Activity, Info } from 'lucide-react';

const LifeCycles: React.FC = () => {
  const [selectedCycle, setSelectedCycle] = useState<string | null>(null);
  const [moonPhase, setMoonPhase] = useState('Luna Creciente');
  const [vitalityLog, setVitalityLog] = useState<{date: string, level: number}[]>([]);
  const [auraColor, setAuraColor] = useState('rgba(124, 144, 130, 0.2)');

  const cycles = [
    { id: 'sleep', label: 'Descanso', icon: Moon, color: 'text-indigo-500', aura: 'rgba(99, 102, 241, 0.3)', suggestion: 'Asociada tradicionalmente a infusiones de tarde' },
    { id: 'relax', label: 'Relajación', icon: Flame, color: 'text-orange-500', aura: 'rgba(249, 115, 22, 0.3)', suggestion: 'Aromática y bienestar general' },
    { id: 'aromatic', label: 'Aromática', icon: ShieldCheck, color: 'text-blue-500', aura: 'rgba(59, 130, 246, 0.3)', suggestion: 'Lavanda o eucalipto en aromaterapia' },
    { id: 'focus', label: 'Infusiones', icon: Brain, color: 'text-purple-500', aura: 'rgba(168, 85, 247, 0.3)', suggestion: 'Romero o menta en cocina tradicional' }
  ];

  const handleLogVitality = () => {
    const level = Math.floor(Math.random() * 5) + 5;
    const newLog = { date: new Date().toLocaleTimeString(), level };
    setVitalityLog([newLog, ...vitalityLog].slice(0, 5));
    // Feature 5: Aura Vegetal dinámico
    setAuraColor(`rgba(124, 144, 130, ${level/10})`);
  };

  return (
    <div className="p-6 pb-24 antique-card h-full overflow-y-auto no-scrollbar relative">
      
      {/* Feature 5: Aura Background */}
      <div 
        className="absolute inset-0 pointer-events-none transition-all duration-1000 z-0" 
        style={{ background: `radial-gradient(circle at 50% 30%, ${auraColor} 0%, transparent 70%)` }}
      ></div>

      <div className="relative z-10 space-y-8">
        <div className="text-center">
          <div className="inline-block p-4 bg-emerald-50 rounded-full mb-3 botanical-icon text-[#7C9082]">
            <Repeat size={40} />
          </div>
          <h2 className="text-3xl font-black text-[#7C9082] tracking-tighter botanical-font">Ritmos de la Vida</h2>
        </div>

        {/* Feature 2: Sincronizador Lunar (Interactivo) */}
        <div className="bg-white/80 backdrop-blur-md p-6 rounded-[40px] border-2 border-[#E8E4D9] shadow-lg flex items-center justify-between group">
           <div className="space-y-1">
              <h3 className="text-[10px] font-black text-indigo-800 uppercase tracking-widest flex items-center gap-2">
                 <Moon size={14} className="botanical-icon" /> Fase Lunar Actual
              </h3>
              <p className="text-xl font-black text-indigo-950 botanical-font">{moonPhase}</p>
              <p className="text-[8px] font-black uppercase text-gray-400">Poder de Recolección: Óptimo</p>
           </div>
           <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center border-4 border-white shadow-inner animate-pulse">
              <Moon size={32} className="text-indigo-400" />
           </div>
        </div>

        {/* Feature 1: Rueda de Ciclos Interactiva */}
        <div className="grid grid-cols-2 gap-4">
          {cycles.map((c) => (
            <button 
              key={c.id} 
              onClick={() => {
                setSelectedCycle(c.id);
                setAuraColor(c.aura);
              }}
              className={`bg-white p-6 rounded-[40px] border-2 transition-all flex flex-col items-center gap-4 text-center group ${selectedCycle === c.id ? 'border-[#7C9082] scale-105 shadow-xl' : 'border-[#E8E4D9]'}`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${selectedCycle === c.id ? 'bg-[#7C9082] text-white shadow-lg' : 'bg-gray-50 text-gray-400'}`}>
                <c.icon size={24} className="botanical-icon" />
              </div>
              <div>
                <h4 className="text-[9px] font-black uppercase tracking-widest text-gray-500">{c.label}</h4>
                {selectedCycle === c.id && (
                  <div className="mt-2 animate-in slide-in-from-bottom-2">
                     <p className="text-[8px] font-black text-[#7C9082] uppercase leading-tight">{c.suggestion}</p>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Feature 3: Bitácora de Vitalidad */}
        <div className="bg-white p-8 rounded-[48px] border-2 border-[#E8E4D9] shadow-sm space-y-6">
           <div className="flex justify-between items-center">
              <h3 className="text-[10px] font-black text-[#7C9082] uppercase tracking-[0.2em] flex items-center gap-2">
                <Activity size={18} className="botanical-icon" /> Bitácora de Vitalidad
              </h3>
              <button 
                onClick={handleLogVitality}
                className="p-3 bg-[#7C9082] text-white rounded-2xl shadow-lg active:scale-90 transition-transform"
              >
                <Zap size={16} />
              </button>
           </div>
           
           <div className="flex items-end justify-center gap-2 h-24">
              {vitalityLog.length > 0 ? vitalityLog.map((log, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                   <div 
                    className="w-8 bg-[#7C9082] rounded-t-lg transition-all duration-1000" 
                    style={{ height: `${log.level * 15}px`, opacity: 1 - (i * 0.2) }}
                   ></div>
                   <span className="text-[6px] text-gray-300 font-bold uppercase">{log.date.split(':')[1]}s</span>
                </div>
              )) : (
                <p className="text-[9px] text-gray-300 font-black uppercase tracking-widest italic pt-10">Toca el rayo para registrar tu energía...</p>
              )}
           </div>
           
           <div className="bg-[#7C9082]/5 p-4 rounded-3xl border border-[#7C9082]/10 flex gap-4">
              <Info size={16} className="text-[#7C9082] shrink-0" />
              <p className="text-[9px] text-gray-500 font-serif italic">"Explora tus momentos de descanso y bienestar general con infusiones y aromaterapia tradicional."</p>
           </div>
        </div>

        <div className="text-center pt-6 opacity-30">
          <p className="text-[8px] font-black uppercase tracking-[0.4em]">Life Rhythm Engine • v1.6</p>
        </div>
      </div>
    </div>
  );
};

export default LifeCycles;
