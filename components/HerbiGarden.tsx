import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, ShieldAlert, MessageSquare, Send,
  User, Bookmark, Award, Heart, X, ChevronRight
} from 'lucide-react';
import { UserProfile, HistoryItem } from '../types';
import Mascot from './Mascot';
import LegalDisclaimer from './LegalDisclaimer';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getHerbiChatResponse, getHerbiAdvice } from '../services/aiService';

interface HerbiGardenProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  history: HistoryItem[];
  locationContext?: string;
  onAddKarma?: (amount: number) => void;
  onShowPricing?: () => void;
}

const HerbiGarden: React.FC<HerbiGardenProps> = ({
  userProfile,
  history,
  onUpdateProfile,
  locationContext,
  onAddKarma,
}) => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const [showHerbiChat, setShowHerbiChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'assistant'; text: string }[]>([
    {
      role: 'assistant',
      text: `¡Hola ${userProfile.name || 'explorador'}! Soy Herbi, tu asistente educativo de botánica. Escribe el nombre de cualquier especie o tema cultural que desees explorar.`,
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [herbiTone, setHerbiTone] = useState<'scientific' | 'ancestral' | 'empathic'>(
    userProfile.herbiTone || 'ancestral'
  );

  const generateAdvice = async () => {
    setShowHerbiChat(true);
    setIsTyping(true);
    setChatHistory((prev) => [...prev, { role: 'user', text: 'Dame una sugerencia botánica para hoy.' }]);
    try {
      const advice = await getHerbiAdvice(history, userProfile, locationContext, i18n.language);
      setChatHistory((prev) => [...prev, { role: 'assistant', text: advice }]);
      onAddKarma?.(20);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatHistory((prev) => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsTyping(true);
    try {
      const formatted = chatHistory.map((h) => ({ role: h.role, content: h.text }));
      const response = await getHerbiChatResponse(
        [...formatted, { role: 'user', content: userMsg }],
        userProfile,
        locationContext,
        i18n.language
      );
      setChatHistory((prev) => [...prev, { role: 'assistant', text: response }]);
    } finally {
      setIsTyping(false);
    }
  };

  const updateTone = (tone: 'scientific' | 'ancestral' | 'empathic') => {
    setHerbiTone(tone);
    onUpdateProfile({ ...userProfile, herbiTone: tone });
  };

  const progress = (history.length % 5) * 20;
  const wisdomLevel = Math.floor(history.length / 5) + 1;

  return (
    <div className="space-y-6 py-2 text-left">
      <div className="space-y-1">
        <p className="text-[12px] font-semibold text-[#1F6F4A]">Para ti</p>
        <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#1D1D1F] leading-tight">
          El Jardín de Herbi
        </h1>
        <p className="text-[14px] text-[#6E6E73]">La IA se adapta a tus intereses botánicos.</p>
        <div className="flex flex-wrap gap-2 pt-2">
          {(userProfile.interests || []).length > 0 ? (
            (userProfile.interests || []).slice(0, 4).map((interest) => (
              <span
                key={interest}
                className="px-3 py-1 rounded-full bg-[#EAF4EE] border border-[#1F6F4A]/15 text-[#1F6F4A] text-[12px] font-medium capitalize"
              >
                {interest}
              </span>
            ))
          ) : (
            <span className="px-3 py-1 rounded-full bg-[#F5F5F7] border border-black/[0.06] text-[#6E6E73] text-[12px] font-medium">
              Explora tu primera planta para personalizar tus referencias
            </span>
          )}
        </div>
      </div>

      {/* Main Herbi Assistant Card */}
      <div className="apple-card p-6 flex flex-col sm:flex-row items-center gap-5">
        <div className="w-24 h-24 rounded-[28px] bg-[#EAF4EE] flex items-center justify-center shrink-0">
          <Mascot variant={history.length > 5 ? 'success' : 'happy'} size={76} />
        </div>
        <div className="flex-1 text-center sm:text-left space-y-3">
          <div>
            <h2 className="text-[18px] font-semibold text-[#1D1D1F]">Conversa con Herbi</h2>
            <p className="text-[13px] text-[#6E6E73]">
              Consulta historia cultural, compuestos documentados y precauciones generales.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => setShowHerbiChat(true)}
              className="apple-btn-primary px-5 py-2.5 text-[14px] flex items-center justify-center gap-2"
            >
              <MessageSquare size={16} /> Conversar con Herbi
            </button>
            <button
              type="button"
              onClick={generateAdvice}
              className="apple-btn-secondary px-5 py-2.5 text-[14px] flex items-center justify-center gap-2"
            >
              <Sparkles size={16} /> Consejo del día
            </button>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="apple-card p-5 space-y-3">
        <div className="flex items-center justify-between text-[13px]">
          <span className="font-semibold text-[#1D1D1F] flex items-center gap-2">
            <Award size={16} className="text-[#A67C2E]" /> Nivel de exploración {wisdomLevel}
          </span>
          <span className="text-[#6E6E73]">{history.length} plantas guardadas</span>
        </div>
        <div className="h-2 rounded-full bg-[#F5F5F7] overflow-hidden">
          <div className="h-full bg-[#1F6F4A] rounded-full transition-all" style={{ width: `${Math.max(8, progress)}%` }} />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: 'Guardián de Seguridad', desc: 'Referencias de interacción', icon: ShieldAlert, path: '/safety', tone: 'bg-red-50 text-red-600' },
          { label: 'Mis Favoritos', desc: 'Plantas y guías', icon: Bookmark, path: '/cabinet', tone: 'bg-[#EAF4EE] text-[#1F6F4A]' },
          { label: 'Perfil', desc: 'Preferencias botánicas', icon: User, path: '/profile', tone: 'bg-[#FBF6EB] text-[#A67C2E]' },
        ].map((item) => (
          <button
            key={item.path}
            type="button"
            onClick={() => navigate(item.path)}
            className="apple-card p-4 flex items-center gap-3 text-left hover:border-[#1F6F4A]/30"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.tone}`}>
              <item.icon size={19} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-[#1D1D1F] truncate">{item.label}</p>
              <p className="text-[12px] text-[#6E6E73] truncate">{item.desc}</p>
            </div>
            <ChevronRight size={15} className="text-[#86868B] shrink-0" />
          </button>
        ))}
      </div>

      {/* Tone Selector */}
      <div className="apple-card p-5 space-y-3">
        <h3 className="text-[14px] font-semibold text-[#1D1D1F]">Estilo de respuesta de Herbi</h3>
        <div className="apple-segmented flex">
          {[
            { id: 'scientific', label: 'Académico' },
            { id: 'ancestral', label: 'Cultural' },
            { id: 'empathic', label: 'Cercano' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => updateTone(opt.id as any)}
              className={`flex-1 py-2 rounded-full text-[13px] font-medium transition-all ${
                herbiTone === opt.id ? 'bg-white text-[#1D1D1F] shadow-sm' : 'text-[#6E6E73]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <LegalDisclaimer variant="fixed" />

      {/* Chat Modal */}
      <AnimatePresence>
        {showHerbiChat && (
          <div className="fixed inset-0 z-[500] bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={() => setShowHerbiChat(false)}>
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 30, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg h-[82vh] flex flex-col shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-black/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#EAF4EE] flex items-center justify-center">
                    <Mascot size={30} variant="happy" />
                  </div>
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#1D1D1F]">Herbi</h3>
                    <p className="text-[12px] text-[#6E6E73]">Asistente botánico educativo</p>
                  </div>
                </div>
                <button type="button" onClick={() => setShowHerbiChat(false)} className="w-8 h-8 rounded-full bg-black/[0.05] flex items-center justify-center text-[#6E6E73]">
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#F5F5F7]">
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] px-4 py-3 rounded-2xl text-[14px] leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-[#1F6F4A] text-white rounded-br-sm'
                          : 'bg-white text-[#1D1D1F] border border-black/[0.06] rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-black/[0.06] px-4 py-3 rounded-2xl text-[13px] text-[#6E6E73]">
                      Escribiendo...
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-black/[0.06] bg-white space-y-2.5">
                <LegalDisclaimer variant="compact" />
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Pregunta sobre una planta..."
                    className="apple-input flex-1 px-4 py-2.5"
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim() || isTyping}
                    className="apple-btn-primary w-11 h-11 flex items-center justify-center disabled:opacity-40 shrink-0"
                    aria-label="Enviar"
                  >
                    <Send size={17} />
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HerbiGarden;
