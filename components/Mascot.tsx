import React from 'react';
import { motion } from 'framer-motion';

interface MascotProps {
  variant: 'neutral' | 'success' | 'error' | 'thinking' | 'happy';
  size?: number;
  className?: string;
}

const Mascot: React.FC<MascotProps> = ({ variant, size = 120, className = '' }) => {
  // Theme and color configuration (highly polished alchemical aesthetic)
  const c = {
    stroke: '#1b2d1c',      // Elegant deep forest boundary
    crownGold: '#E6C653',   // Radiant alchemical gold
    highlightWhite: '#FFFFFF'
  };

  const bodyAnimation = {
    y: [0, -6, 0],
    scale: [1, 1.02, 1],
    transition: { 
      duration: 3.8, 
      repeat: Infinity, 
      ease: "easeInOut" 
    }
  };

  const slowSpin = {
    rotate: [0, 360],
    transition: {
      duration: 12,
      repeat: Infinity,
      ease: "linear"
    }
  };

  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 200 200" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} filter drop-shadow-[0_8px_16px_rgba(40,60,45,0.15)]`}
    >
      <defs>
        {/* Body Gradient: Organic Sage to Forest Green */}
        <linearGradient id="herbyBodyGrad" x1="100" y1="20" x2="100" y2="200" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#AEE2BD" />
          <stop offset="60%" stopColor="#7FB08E" />
          <stop offset="100%" stopColor="#679A76" />
        </linearGradient>

        {/* Leaf Arm / Hair Gradient */}
        <linearGradient id="herbyLeafGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6FA056" />
          <stop offset="100%" stopColor="#3E612C" />
        </linearGradient>
        
        {/* Golden Alchemical Spark Gradient */}
        <linearGradient id="herbiGoldGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE066" />
          <stop offset="100%" stopColor="#D4AF37" />
        </linearGradient>

        {/* Soft Cheeks Radial Gradient */}
        <radialGradient id="herbyCheeksGrad">
          <stop offset="0%" stopColor="#FFA69E" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#FFA69E" stopOpacity="0" />
        </radialGradient>

        {/* Soft Drop Shadow for Inner Depth */}
        <filter id="innerGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in2="SourceAlpha" operator="arithmetic" k2="-1" k3="1" result="shadowDiff" />
          <feFlood floodColor="#3B5F45" floodOpacity="0.35" />
          <feComposite in2="shadowDiff" operator="in" />
          <feComposite in2="SourceGraphic" operator="over" />
        </filter>
      </defs>

      <motion.g 
        initial={{ scale: 0.9, y: 10 }} 
        animate={bodyAnimation}
        className="origin-bottom"
      >
        {/* Ambient Ground Shadow */}
        <motion.ellipse 
          cx="100" cy="188" rx="55" ry="9" 
          fill="#0c180e" fillOpacity="0.16" 
          animate={{ scale: [1, 1.08, 1], opacity: [0.16, 0.08, 0.16] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Mascot Body - Exquisite Teardrop / Leaf Sprout Structure */}
        <motion.path 
          d="M100 24C100 24 158 92 158 138C158 170 132 196 100 196C68 196 42 170 42 138C42 92 100 24 100 24Z" 
          fill="url(#herbyBodyGrad)" 
          stroke={c.stroke} 
          strokeWidth="4" 
          strokeLinejoin="round"
          filter="url(#innerGlow)"
        />
        
        {/* Elegant Gold Crescent Moon Mark (Symbol of Alchemy and Herbal Medicine) */}
        <motion.path 
          d="M100 48 C105 48, 108 52, 108 57 C108 62, 104 66, 100 66 C98 62, 98 52, 100 48 Z" 
          fill="url(#herbiGoldGrad)"
          opacity="0.9"
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Leaf Arms and Botanical Extremities */}
        <g>
          {variant === 'success' || variant === 'happy' ? (
            <>
              <motion.g
                animate={{ rotate: [-10, 8, -10] }}
                transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
                style={{ transformBox: 'view-box', transformOrigin: '44px 126px' }}
              >
                <path d="M44 126 C 22 106, 18 78, 38 66" stroke={c.stroke} strokeWidth="5.5" strokeLinecap="round" fill="none" />
                <path d="M28 66 Q 38 46 48 66 Q 38 86 28 66 Z" fill="url(#herbyLeafGrad)" stroke={c.stroke} strokeWidth="2.5" />
              </motion.g>
              <motion.g
                animate={{ rotate: [10, -8, 10] }}
                transition={{ repeat: Infinity, duration: 1.9, ease: "easeInOut" }}
                style={{ transformBox: 'view-box', transformOrigin: '156px 126px' }}
              >
                <path d="M156 126 C 178 106, 182 78, 162 66" stroke={c.stroke} strokeWidth="5.5" strokeLinecap="round" fill="none" />
                <path d="M172 66 Q 162 46 152 66 Q 162 86 172 66 Z" fill="url(#herbyLeafGrad)" stroke={c.stroke} strokeWidth="2.5" />
              </motion.g>
            </>
          ) : variant === 'error' ? (
            <>
              {/* Composed Melancholy/Worried Arms */}
              <motion.path 
                d="M44 136 C 28 136, 26 156, 44 166" 
                stroke={c.stroke} strokeWidth="5.5" strokeLinecap="round" fill="none" 
                animate={{ y: [0, 2, 0] }} 
                transition={{ repeat: Infinity, duration: 3 }} 
              />
              <motion.path 
                d="M156 136 C 172 136, 174 156, 156 166" 
                stroke={c.stroke} strokeWidth="5.5" strokeLinecap="round" fill="none" 
                animate={{ y: [0, 2, 0] }} 
                transition={{ repeat: Infinity, duration: 3.2 }} 
              />
              {/* Sad drooping leaves */}
              <path d="M44 166 Q 52 176 44 184 Q 36 176 44 166 Z" fill="url(#herbyLeafGrad)" stroke={c.stroke} strokeWidth="2" />
              <path d="M156 166 Q 148 176 156 184 Q 164 176 156 166 Z" fill="url(#herbyLeafGrad)" stroke={c.stroke} strokeWidth="2" />
            </>
          ) : (
            <>
              <motion.g
                animate={{ rotate: [-5, 5, -5] }}
                transition={{ repeat: Infinity, duration: 2.3, ease: "easeInOut" }}
                style={{ transformBox: 'view-box', transformOrigin: '44px 136px' }}
              >
                <path d="M44 136 C 20 134, 18 116, 28 106" stroke={c.stroke} strokeWidth="5.5" strokeLinecap="round" fill="none" />
                <path d="M28 106 Q 18 86 38 86 Q 48 106 28 106 Z" fill="url(#herbyLeafGrad)" stroke={c.stroke} strokeWidth="2.5" />
              </motion.g>
              <motion.g
                animate={{ rotate: [5, -5, 5] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "easeInOut" }}
                style={{ transformBox: 'view-box', transformOrigin: '156px 136px' }}
              >
                <path d="M156 136 C 180 134, 182 116, 172 106" stroke={c.stroke} strokeWidth="5.5" strokeLinecap="round" fill="none" />
                <path d="M172 106 Q 182 86 162 86 Q 152 106 172 106 Z" fill="url(#herbyLeafGrad)" stroke={c.stroke} strokeWidth="2.5" />
              </motion.g>
            </>
          )}
        </g>

        {/* Polished Expressions & Eyes */}
        <motion.g animate={{ y: [0, 1.2, 0] }} transition={{ repeat: Infinity, duration: 2.2 }}>
          {variant === 'thinking' ? (
            <>
              {/* Deep Thinker - Wide cute eyes with pupils & reflective light */}
              <g>
                <circle cx="80" cy="126" r="9" fill="white" stroke={c.stroke} strokeWidth="2.5" />
                <motion.circle cx="80" cy="126" r="5" fill="#2d3d30" animate={{ x: [-2.5, 2.5, -2.5], y: [-1, 1, -1] }} transition={{ repeat: Infinity, duration: 3.2 }} />
                <circle cx="78" cy="123" r="2" fill="white" />
              </g>
              <g>
                <circle cx="120" cy="121" r="8" fill="white" stroke={c.stroke} strokeWidth="2.5" />
                <motion.circle cx="120" cy="121" r="4.5" fill="#2d3d30" animate={{ x: [2.5, -2.5, 2.5], y: [1, -1, 1] }} transition={{ repeat: Infinity, duration: 3.4 }} />
                <circle cx="118" cy="118" r="1.8" fill="white" />
              </g>
              {/* Cute curiosity mouth */}
              <path 
                d="M92 146 Q 100 142 108 146" 
                stroke="#2d3d30" strokeWidth="3.5" strokeLinecap="round" fill="none"
              />
              {/* Golden Alchemical Spark of brilliance */}
              <motion.g animate={slowSpin} className="origin-[145px_60px]">
                <path d="M145 42 L 148 52 L 158 55 L 148 58 L 145 68 L 142 58 L 132 55 L 142 52 Z" fill="url(#herbiGoldGrad)" />
              </motion.g>
            </>
          ) : variant === 'error' ? (
            <>
              {/* Error / Warning (Dizzy Cross Eyes) */}
              <path d="M74 121 L 86 131 M 86 121 L 74 131" stroke="#2d3d30" strokeWidth="4" strokeLinecap="round" />
              <path d="M114 121 L 126 131 M 126 121 L 114 131" stroke="#2d3d30" strokeWidth="4" strokeLinecap="round" />
              
              {/* Sad/Surprised curved small mouth */}
              <motion.path 
                d="M94 152 Q 100 146 106 152" 
                stroke="#2d3d30" strokeWidth="3.5" strokeLinecap="round" fill="none"
                animate={{ y: [0, 1.5, 0] }} 
                transition={{ repeat: Infinity, duration: 0.6 }} 
              />
              <text x="142" y="75" fontSize="36" fill="url(#herbiGoldGrad)" className="font-brand font-black select-none">!</text>
            </>
          ) : variant === 'success' || variant === 'happy' ? (
            <>
              {/* Vibrant Happy curved anime-style eyes */}
              <path d="M74 126 Q 80 114 86 126" stroke="#1c2c1e" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M114 126 Q 120 114 126 126" stroke="#1c2c1e" strokeWidth="4" strokeLinecap="round" fill="none" />
              {/* Jovial wide-open smiling mouth */}
              <motion.path 
                d="M90 142 Q 100 158 110 142" 
                stroke="#1c2c1e" strokeWidth="3" strokeLinecap="round" fill="#1c2c1e" 
                animate={{ scaleY: [1, 1.25, 1], y: [0, 1, 0] }}
                transition={{ repeat: Infinity, duration: 1.6 }}
              />
              {/* Glowing blush cheeks gradient */}
              <circle cx="68" cy="136" r="10" fill="url(#herbyCheeksGrad)" />
              <circle cx="132" cy="136" r="10" fill="url(#herbyCheeksGrad)" />
            </>
          ) : (
            <>
              {/* Neutral / Guardian Cute Look */}
              <g>
                <circle cx="78" cy="126" r="8.5" fill="white" stroke={c.stroke} strokeWidth="2.5" />
                <motion.circle cx="78" cy="126" r="5" fill="#2d3d30" animate={{ scale: [1, 0.92, 1], x: [-0.8, 0.8, -0.8] }} transition={{ repeat: Infinity, duration: 4.5 }} />
                <circle cx="76.5" cy="123" r="2" fill="white" />
              </g>
              <g>
                <circle cx="122" cy="126" r="8.5" fill="white" stroke={c.stroke} strokeWidth="2.5" />
                <motion.circle cx="122" cy="126" r="5" fill="#2d3d30" animate={{ scale: [1, 0.92, 1], x: [0.8, -0.8, 0.8] }} transition={{ repeat: Infinity, duration: 4.7 }} />
                <circle cx="120.5" cy="123" r="2" fill="white" />
              </g>
              {/* Calm satisfied smile */}
              <path d="M94 145 Q 100 153 106 145" stroke="#2d3d30" strokeWidth="3" strokeLinecap="round" fill="none" />
              {/* Cute soft blushes */}
              <circle cx="66" cy="136" r="8.5" fill="url(#herbyCheeksGrad)" />
              <circle cx="134" cy="134" r="8.5" fill="url(#herbyCheeksGrad)" />
            </>
          )}
        </motion.g>

        {/* Dynamic Sprout Top Header (Crown of Natural Knowledge) */}
        <motion.g 
          animate={{ rotate: [-4, 4, -4] }} 
          transition={{ repeat: Infinity, duration: 4.2, ease: "easeInOut" }} 
          style={{ originX: "100px", originY: "38px" }}
        >
          {/* Left Crown Sprout Leaf */}
          <motion.path 
            d="M100 24 Q 78 7 66 32 Q 88 43 100 24 Z" 
            fill="url(#herbyLeafGrad)" stroke={c.stroke} strokeWidth="3" 
            animate={{ rotate: [-6, 6, -6] }}
            transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut" }}
          />
          {/* Right Crown Sprout Leaf */}
          <motion.path 
            d="M100 24 Q 122 2 134 27 Q 112 43 100 24 Z" 
            fill="#5a8c43" stroke={c.stroke} strokeWidth="3" 
            animate={{ rotate: [6, -6, 6] }}
            transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
          />
        </motion.g>

      </motion.g>
    </svg>
  );
};

export default Mascot;
