import React from 'react';
import { motion } from 'framer-motion';

interface LevelBadgeProps {
  level: 'seed' | 'sprout' | 'plant' | 'tree';
  size?: number;
}

const LevelBadge: React.FC<LevelBadgeProps> = ({ level, size = 64 }) => {
  const colors = {
    pot: '#8D6E63',
    green: '#4F772D',
    gold: '#FFB300'
  };

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        {/* Pot Base (Common) */}
        <path d="M30 70 L 35 90 L 65 90 L 70 70 Z" fill={colors.pot} />
        <rect x="25" y="65" width="50" height="8" rx="2" fill="#795548" />

        {/* Growth Stages */}
        {level === 'seed' && (
          <circle cx="50" cy="65" r="4" fill={colors.green} />
        )}

        {level === 'sprout' && (
          <path d="M50 65 L 50 45 M 50 45 Q 35 35 35 50 M 50 45 Q 65 35 65 50" stroke={colors.green} strokeWidth="4" strokeLinecap="round" fill="none" />
        )}

        {level === 'plant' && (
          <g>
            <path d="M50 65 L 50 35" stroke={colors.green} strokeWidth="4" strokeLinecap="round" />
            <path d="M50 55 Q 30 45 30 60" stroke={colors.green} strokeWidth="3" fill="none" />
            <path d="M50 45 Q 70 35 70 50" stroke={colors.green} strokeWidth="3" fill="none" />
            <circle cx="50" cy="35" r="5" fill="#F06292" />
          </g>
        )}

        {level === 'tree' && (
          <g>
            <path d="M50 70 L 50 30" stroke="#5D4037" strokeWidth="8" strokeLinecap="round" />
            <circle cx="50" cy="30" r="25" fill={colors.green} />
            <circle cx="35" cy="40" r="15" fill={colors.green} />
            <circle cx="65" cy="40" r="15" fill={colors.green} />
            {/* Gold sparkles */}
            <path d="M50 10 L 52 15 L 57 17 L 52 19 L 50 24 L 48 19 L 43 17 L 48 15 Z" fill={colors.gold} />
          </g>
        )}
      </svg>
      
      {/* Level Label */}
      <div className="absolute -bottom-4 bg-[#7C9082] text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-full tracking-widest shadow-sm whitespace-nowrap">
        {level === 'seed' && 'Novato'}
        {level === 'sprout' && 'Iniciado'}
        {level === 'plant' && 'Jardinero'}
        {level === 'tree' && 'Maestro'}
      </div>
    </div>
  );
};

export default LevelBadge;
