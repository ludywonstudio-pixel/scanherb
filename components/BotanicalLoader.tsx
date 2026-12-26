
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sprout, Microscope, FlaskConical, Sparkles, BookOpen, Fingerprint } from 'lucide-react';
import ScanHerbLogo from './ScanHerbLogo';

interface BotanicalLoaderProps {
  message?: string;
}

const steps = [
  { icon: Fingerprint, text: "Escaneando firmas moleculares...", color: "text-blue-500" },
  { icon: Sprout, text: "Consultando el herbario ancestral...", color: "text-green-500" },
  { icon: Microscope, text: "Analizando estructura celular...", color: "text-emerald-500" },
  { icon: FlaskConical, text: "Calculando perfiles de extracción...", color: "text-purple-500" },
  { icon: Sparkles, text: "Sintonizando virtudes de la planta...", color: "text-amber-500" },
  { icon: BookOpen, text: "Redactando informe magistral...", color: "text-[#7C9082]" }
];

export const BotanicalLoader: React.FC<BotanicalLoaderProps> = ({ message }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setCurrentStep(prev => (prev + 1) % steps.length);
    }, 2500);

    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) return 100;
        return prev + 1;
      });
    }, 150);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, []);

  const StepIcon = steps[currentStep].icon;

  return (
    <div className="flex flex-col items-center justify-center p-12 space-y-12 w-full max-w-sm mx-auto">
      <div className="relative">
        {/* Animated Rings */}
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute inset-[-20px] border-2 border-dashed border-[#7C9082]/20 rounded-full"
        />
        <motion.div 
          animate={{ rotate: -360 }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute inset-[-40px] border border-dotted border-[#7C9082]/10 rounded-full"
        />
        
        {/* Central Icon */}
        <div className="w-32 h-32 bg-white rounded-[40px] border-2 border-[#E8E4D9] shadow-inner flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03]">
            <ScanHerbLogo variant="symbol" size={100} colorMode="light" />
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ y: 20, opacity: 0, scale: 0.8 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: -20, opacity: 0, scale: 0.8 }}
              className={`flex flex-col items-center gap-2 ${steps[currentStep].color}`}
            >
              <StepIcon size={48} strokeWidth={1.5} />
            </motion.div>
          </AnimatePresence>
          
          {/* Liquid Progress Fill */}
          <motion.div 
            className="absolute bottom-0 left-0 right-0 bg-[#7C9082]/10 z-0"
            initial={{ height: 0 }}
            animate={{ height: `${progress}%` }}
            transition={{ ease: "linear" }}
          />
        </div>

        {/* Orbiting particles */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-[#7C9082] rounded-full"
            animate={{
              x: [Math.cos(i * 120) * 80, Math.cos(i * 120 + Math.PI * 2) * 80],
              y: [Math.sin(i * 120) * 80, Math.sin(i * 120 + Math.PI * 2) * 80],
              scale: [1, 0.5, 1],
              opacity: [0.5, 1, 0.5]
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              delay: i * 0.5,
              ease: "linear"
            }}
          />
        ))}
      </div>

      <div className="text-center space-y-6 w-full">
        <div className="space-y-2">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentStep}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="text-[10px] font-black text-[#7C9082] uppercase tracking-[0.3em] h-4"
            >
              {steps[currentStep].text}
            </motion.p>
          </AnimatePresence>
          <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest">
            {message || "Herbi está procesando la sabiduría botánica..."}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="w-full h-3 bg-[#E8E4D9]/30 rounded-full overflow-hidden border border-[#E8E4D9]/20 p-0.5">
            <motion.div 
              className="h-full bg-[#7C9082] rounded-full relative"
              style={{ width: `${progress}%` }}
              transition={{ ease: "linear" }}
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
            </motion.div>
          </div>
          <div className="flex justify-between items-center text-[10px] font-black text-[#7C9082]/80 uppercase tracking-widest">
            <span>Sincronización</span>
            <span>{progress}%</span>
          </div>
        </div>

        {/* Didactic Tip */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="bg-[#7C9082]/5 p-4 rounded-2xl border border-[#7C9082]/10"
        >
          <p className="text-[10px] text-gray-700 font-serif italic leading-relaxed">
             {(() => {
               const tips = [
                 "¿Sabías que algunas plantas medicinales tienen 'firmas' (Signature Theory) que indican qué parte del cuerpo ayudan?",
                 "El tiempo de infusión ideal para hojas tiernas es de 5 minutos, mientras que las raíces requieren hasta 15 minutos.",
                 "Evita recolectar plantas cerca de carreteras; pueden absorber metales pesados del ambiente.",
                 "La luna llena es el momento tradicional para recolectar hojas, ya que la savia está en su punto más alto.",
                 "Siempre verifica la toxicidad antes de cualquier preparación; algunas plantas son maravillosas por fuera pero peligrosas por dentro."
               ];
               return tips[currentStep % tips.length];
             })()}
          </p>
        </motion.div>
      </div>
    </div>
  );
};
