
import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface MoleculeFlowProps {
  active: boolean;
  onComplete?: () => void;
}

const MoleculeFlow: React.FC<MoleculeFlowProps> = ({ active, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Particle[] = [];
    const connections: Connection[] = [];

    class Particle {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      color: string;
      label: string;

      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 5 + 2;
        this.speedX = (Math.random() - 0.5) * 3;
        this.speedY = (Math.random() - 0.5) * 3;
        const colors = ['#7C9082', '#A3B18A', '#FEEAFA', '#606C38'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        const labels = ['C', 'H', 'O', 'N', 'OH', 'CO', 'CH3'];
        this.label = labels[Math.floor(Math.random() * labels.length)];
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x > canvas.width) this.x = 0;
        else if (this.x < 0) this.x = canvas.width;
        if (this.y > canvas.height) this.y = 0;
        else if (this.y < 0) this.y = canvas.height;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        ctx.font = '8px monospace';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText(this.label, this.x, this.y + 3);
      }
    }

    class Connection {
      p1: Particle;
      p2: Particle;
      opacity: number;

      constructor(p1: Particle, p2: Particle) {
        this.p1 = p1;
        this.p2 = p2;
        this.opacity = 0;
      }

      draw() {
        const dx = this.p1.x - this.p2.x;
        const dy = this.p1.y - this.p2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 150) {
          this.opacity = 1 - (distance / 150);
          ctx.beginPath();
          ctx.strokeStyle = `rgba(124, 144, 130, ${this.opacity * 0.5})`;
          ctx.lineWidth = 1;
          ctx.moveTo(this.p1.x, this.p1.y);
          ctx.lineTo(this.p2.x, this.p2.y);
          ctx.stroke();
        }
      }
    }

    for (let i = 0; i < 50; i++) {
      particles.push(new Particle());
    }

    let animationFrameId: number;

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Background glow
      const gradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, canvas.width / 2
      );
      gradient.addColorStop(0, 'rgba(124, 144, 130, 0.1)');
      gradient.addColorStop(1, 'rgba(124, 144, 130, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach(p => {
        p.update();
        p.draw();
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          new Connection(particles[i], particles[j]).draw();
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [active]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1000] bg-black/40 backdrop-blur-sm overflow-hidden"
        >
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
          
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-8 z-10">
             <motion.div 
               animate={{ 
                 scale: [1, 1.1, 1],
                 rotate: [0, 5, -5, 0]
               }}
               transition={{ duration: 4, repeat: Infinity }}
               className="w-32 h-32 bg-[#7C9082] rounded-[40px] flex items-center justify-center text-white shadow-2xl shadow-emerald-500/20"
             >
                <div className="flex flex-col items-center">
                   <div className="w-12 h-1 bg-white/20 rounded-full mb-2" />
                   <div className="w-16 h-1 bg-white/40 rounded-full mb-2" />
                   <div className="w-8 h-1 bg-white/20 rounded-full" />
                </div>
             </motion.div>
             <h3 className="text-xl font-black text-white botanical-font uppercase tracking-widest text-center px-10">
                Sintetizando Sinergia Alquímica...
             </h3>
             <p className="text-[10px] font-serif italic text-white/60 text-center px-12">
               Analizando afinidades químicas y evidencias etnobotánicas tradicionales
             </p>
          </div>

          <button 
            onClick={onComplete}
            className="absolute top-8 right-8 p-4 bg-white/10 text-white rounded-full backdrop-blur-md hover:bg-white/20 transition-all pointer-events-auto"
          >
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default MoleculeFlow;
