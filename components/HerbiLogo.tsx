
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Sparkles, Sprout, Flower } from 'lucide-react';

interface HerbiLogoProps {
  stage?: 'baby' | 'young' | 'adult' | 'master' | 'bloom';
  size?: number;
  showText?: boolean;
}

const HerbiLogo: React.FC<HerbiLogoProps> = ({ stage = 'adult', size = 80, showText = false }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <motion.div 
        className="relative flex items-center justify-center"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        style={{ width: size, height: size }}
      >
        <AnimatePresence mode="wait">
          {stage === 'baby' && (
            <motion.div 
              key="baby"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              className="text-emerald-500"
            >
              <Sprout size={size} />
            </motion.div>
          )}
          {stage === 'young' && (
            <motion.div 
              key="young"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              className="text-emerald-600"
            >
              <Leaf size={size} />
            </motion.div>
          )}
          {stage === 'adult' && (
            <motion.div 
              key="adult"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              className="text-emerald-700"
            >
              <Flower size={size} />
            </motion.div>
          )}
          {stage === 'master' && (
            <motion.div 
              key="master"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative text-[#7C9082]"
            >
              <Flower size={size} />
              <motion.div 
                className="absolute -top-2 -right-2 text-amber-400"
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles size={size / 3} />
              </motion.div>
            </motion.div>
          )}
          {stage === 'bloom' && (
            <motion.div 
              key="bloom" 
              className="relative flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, 10, -10, 0]
                }}
                transition={{ duration: 3, repeat: Infinity }}
                className="text-emerald-600"
              >
                <motion.div
                  animate={{ 
                    rotateY: [0, 180, 360],
                  }}
                  transition={{ duration: 6, repeat: Infinity }}
                >
                  <Flower size={size} />
                </motion.div>
              </motion.div>
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [1, 1.5, 1], opacity: [0, 1, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute text-amber-300 pointer-events-none"
              >
                <Sparkles size={size * 1.5} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      {showText && (
        <motion.h1 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-black botanical-font text-[#2C332E] tracking-tighter uppercase"
        >
          SCANHERB
        </motion.h1>
      )}
    </div>
  );
};

export default HerbiLogo;
