import React from 'react';

const BotanicalBackground: React.FC = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div
        className="w-full h-[420px]"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(31, 111, 74, 0.08), rgba(245, 245, 247, 0) 70%)',
        }}
      />
    </div>
  );
};

export default BotanicalBackground;
