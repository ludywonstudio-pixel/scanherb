import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { X, Mail, Lock, User, Sparkles, ShieldCheck, Crown } from 'lucide-react';

interface AuthOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (session: any) => void;
}

const AuthOverlay: React.FC<AuthOverlayProps> = ({ isOpen, onClose, onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (mode === 'signup') {
        const { data, error: signupError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username }
          }
        });
        if (signupError) throw signupError;
        alert('Revisa tu email para confirmar tu cuenta botánica.');
        setMode('login');
      } else {
        const { data, error: loginError } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        if (loginError) throw loginError;
        onSuccess(data.session);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Error en la conexión con el Codex');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-[#4A5D50]/80 backdrop-blur-sm"
        >
          <motion.div 
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            className="w-full max-w-sm bg-[#FDFCF5] rounded-[48px] overflow-hidden shadow-2xl border-4 border-white flex flex-col relative"
          >
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 bg-gray-100 rounded-full text-gray-400 hover:bg-gray-200 transition-colors"
            >
              <X size={18} />
            </button>

            <div className="p-8 space-y-6">
              <div className="text-center space-y-2">
                 <div className="w-16 h-16 bg-[#7C9082] rounded-[24px] flex items-center justify-center text-white mx-auto shadow-lg shadow-emerald-500/10">
                    <Sparkles size={32} />
                 </div>
                 <h3 className="text-2xl font-black text-[#4A5D50] uppercase tracking-tighter botanical-font">
                    {mode === 'login' ? 'Acceder al Codex' : 'Iniciación Botánica'}
                 </h3>
                 <p className="text-[10px] text-[#7C9082] font-black uppercase tracking-widest">
                    Sincroniza tu conocimiento en la nube
                 </p>
              </div>

              {error && (
                <div className="bg-red-50 p-3 rounded-2xl border border-red-100 flex items-center gap-3">
                   <div className="w-8 h-8 bg-red-100 text-red-500 rounded-lg flex items-center justify-center shrink-0">
                      <ShieldCheck size={16} />
                   </div>
                   <p className="text-[9px] text-red-600 font-bold uppercase tracking-tight">{error}</p>
                </div>
              )}

              <form onSubmit={handleAuth} className="space-y-4">
                 {mode === 'signup' && (
                   <div className="space-y-1">
                      <label className="text-[8px] font-black text-[#7C9082] uppercase tracking-[0.2em] ml-2">Nombre Alquimista</label>
                      <div className="relative">
                         <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                         <input 
                           type="text" 
                           required 
                           value={username}
                           onChange={(e) => setUsername(e.target.value)}
                           placeholder="Tu nombre..."
                           className="w-full bg-white p-4 pl-12 rounded-[24px] border-2 border-[#E8E4D9] focus:border-[#7C9082] outline-none text-xs font-bold transition-all"
                         />
                      </div>
                   </div>
                 )}
                 <div className="space-y-1">
                    <label className="text-[8px] font-black text-[#7C9082] uppercase tracking-[0.2em] ml-2">Email</label>
                    <div className="relative">
                       <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                       <input 
                         type="email" 
                         required 
                         value={email}
                         onChange={(e) => setEmail(e.target.value)}
                         placeholder="alquimia@scanherb.com"
                         className="w-full bg-white p-4 pl-12 rounded-[24px] border-2 border-[#E8E4D9] focus:border-[#7C9082] outline-none text-xs font-bold transition-all"
                       />
                    </div>
                 </div>
                 <div className="space-y-1">
                    <label className="text-[8px] font-black text-[#7C9082] uppercase tracking-[0.2em] ml-2">Contraseña</label>
                    <div className="relative">
                       <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                       <input 
                         type="password" 
                         required 
                         value={password}
                         onChange={(e) => setPassword(e.target.value)}
                         placeholder="••••••••"
                         className="w-full bg-white p-4 pl-12 rounded-[24px] border-2 border-[#E8E4D9] focus:border-[#7C9082] outline-none text-xs font-bold transition-all"
                       />
                    </div>
                 </div>

                 <button 
                   type="submit"
                   disabled={isLoading}
                   className="w-full py-5 bg-[#7C9082] text-white rounded-[28px] text-[11px] font-black uppercase tracking-widest shadow-xl shadow-emerald-500/10 hover:bg-[#4A5D50] transition-all disabled:opacity-50 active:scale-[0.98]"
                 >
                    {isLoading ? 'Conectando...' : mode === 'login' ? 'Descifrar Codex' : 'Crear Identidad'}
                 </button>
              </form>

              <div className="text-center pt-2">
                 <button 
                   onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                   className="text-[9px] font-black text-[#7C9082] uppercase tracking-widest hover:text-[#4A5D50] transition-colors"
                 >
                    {mode === 'login' ? '¿No tienes Codex? Regístrate' : 'Ya tengo un Codex. Acceder'}
                 </button>
              </div>
            </div>

            <div className="bg-[#7C9082]/10 p-6 flex flex-col items-center justify-center space-y-2 border-t-2 border-white">
               <div className="flex items-center gap-2 opacity-50">
                  <ShieldCheck size={14} className="text-[#7C9082]" />
                  <span className="text-[8px] font-black uppercase tracking-widest text-[#7C9082]">Encriptación Grado Alquimista</span>
               </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AuthOverlay;
