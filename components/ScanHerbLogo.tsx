
import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  variant?: 'vertical' | 'horizontal' | 'symbol' | 'text';
  colorMode?: 'dark' | 'light'; // dark for dark background (white text), light for light background (dark green text)
}

const ScanHerbLogo: React.FC<LogoProps> = ({ 
  className = "", 
  size = 150, 
  variant = 'vertical',
  colorMode = 'light'
}) => {
  const brandGreen = "#1A1C19";
  const brandGold = "#D4AF37"; 
  const smokeWhite = "#F5F5F5";

  return (
    <div className={`flex flex-col items-center justify-center ${className}`} style={{ width: variant === 'horizontal' ? 'auto' : size }}>
      <svg
        viewBox={variant === 'horizontal' ? "0 0 450 90" : "0 0 200 230"}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        style={{ width: variant === 'horizontal' ? size * 4.2 : size, height: variant === 'horizontal' ? size : size }}
      >
        <defs>
          <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="50%" stopColor="#E9C46A" />
            <stop offset="100%" stopColor="#C59B27" />
          </linearGradient>
          <filter id="goldShine" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1" result="blur" />
            <feOffset in="blur" dx="0.5" dy="0.5" result="offsetBlur" />
            <feSpecularLighting in="blur" surfaceScale="5" specularConstant="0.75" specularExponent="20" lightingColor="white" result="specOut">
              <fePointLight x="-5000" y="-10000" z="20000" />
            </feSpecularLighting>
            <feComposite in="specOut" in2="SourceAlpha" operator="in" result="specOut" />
            <feComposite in="SourceGraphic" in2="specOut" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" />
          </filter>
        </defs>

        {/* 1. THE SYMBOL (ISOTIPO) */}
        {(variant === 'vertical' || variant === 'symbol' || variant === 'horizontal') && (
          <g transform={
            variant === 'horizontal' 
              ? "translate(15, 0) scale(0.65)" 
              : variant === 'symbol'
                ? "translate(50, 45) scale(1.1)"
                : "translate(50, 15) scale(1.1)"
          }>
            {/* The Central Stem */}
            <path 
              d="M 50 115 L 50 35" 
              stroke="url(#goldGradient)" 
              strokeWidth="4" 
              strokeLinecap="round" 
              style={{ filter: 'url(#goldShine)' }}
            />

            {/* Top Leaf */}
            <path 
              d="M 50 35 C 43 28, 43 19, 50 12 C 57 19, 57 28, 50 35 Z" 
              fill="none"
              stroke="url(#goldGradient)" 
              strokeWidth="4" 
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'url(#goldShine)' }}
            />
            
            {/* Pair 1: Upper Lateral Leaves */}
            {/* Upper Left Leaf */}
            <path 
              d="M 50 48 C 39 42, 28 32, 23 30 C 24 43, 37 51, 50 56 Z" 
              fill="none"
              stroke="url(#goldGradient)" 
              strokeWidth="4" 
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'url(#goldShine)' }}
            />
            {/* Upper Right Leaf */}
            <path 
              d="M 50 48 C 61 42, 72 32, 77 30 C 76 43, 63 51, 50 56 Z" 
              fill="none"
              stroke="url(#goldGradient)" 
              strokeWidth="4" 
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'url(#goldShine)' }}
            />

            {/* Pair 2: Middle Lateral Leaves */}
            {/* Middle Left Leaf */}
            <path 
              d="M 50 66 C 37 60, 25 51, 18 52 C 20 65, 34 70, 50 74 Z" 
              fill="none"
              stroke="url(#goldGradient)" 
              strokeWidth="4" 
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'url(#goldShine)' }}
            />
            {/* Middle Right Leaf */}
            <path 
              d="M 50 66 C 63 60, 75 51, 82 52 C 80 65, 66 70, 50 74 Z" 
              fill="none"
              stroke="url(#goldGradient)" 
              strokeWidth="4" 
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'url(#goldShine)' }}
            />

            {/* Pair 3: Lower Lateral Leaves */}
            {/* Lower Left Leaf */}
            <path 
              d="M 50 84 C 38 79, 27 73, 21 76 C 24 88, 37 90, 50 92 Z" 
              fill="none"
              stroke="url(#goldGradient)" 
              strokeWidth="4" 
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'url(#goldShine)' }}
            />
            {/* Lower Right Leaf */}
            <path 
              d="M 50 84 C 62 79, 73 73, 79 76 C 76 88, 63 90, 50 92 Z" 
              fill="none"
              stroke="url(#goldGradient)"  
              strokeWidth="4" 
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'url(#goldShine)' }}
            />
          </g>
        )}

        {/* 2. THE TEXT (LOGOTIPO) */}
        {(variant === 'vertical' || variant === 'text' || variant === 'horizontal') && (
          <g transform={
            variant === 'vertical' ? "translate(0, 185)" : 
            variant === 'horizontal' ? "translate(100, 60)" : 
            "translate(5, 140)"
          }>
            <text
              fontFamily="'Playfair Display', 'Georgia', serif"
              letterSpacing="0.8px"
              {...(variant === 'vertical' ? { textAnchor: "middle", x: "100" } : {})}
              {...(variant === 'text' ? { textAnchor: "middle", x: "100" } : {})}
            >
              <tspan fontWeight="400" fontSize={variant === 'horizontal' ? "48" : "36"} fill={colorMode === 'dark' ? smokeWhite : brandGreen}>Scan</tspan>
              <tspan fontWeight="400" fontSize={variant === 'horizontal' ? "48" : "36"} fill={brandGold}>Herb</tspan>
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

export default ScanHerbLogo;
