
import React, { useEffect, useRef, useState } from 'react';
import OpenAI from 'openai';
import { Mic, MicOff, PhoneOff, Sparkles, ShieldCheck, Info, Loader2, Signal, Globe, Waves, Map as MapIcon, Compass, XCircle } from 'lucide-react';

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || process.env.API_KEY;
const DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com";

const openai = new OpenAI({
  apiKey: DEEPSEEK_API_KEY,
  baseURL: DEEPSEEK_BASE_URL,
  dangerouslyAllowBrowser: true
});

const getSystemInstruction = (location?: string) => `Eres el asistente educativo de ScanHerb (Inteligencia Botánica).

REGLAS OBLIGATORIAS:
1. Nunca diagnostiques enfermedades ni prometas curar, prevenir o aliviar síntomas médicos específicos. No uses palabras absolutas como "garantiza", "cura", "elimina el dolor" o "100% seguro".
2. Usa lenguaje descriptivo y de atribución tradicional ("se ha utilizado tradicionalmente en...").
3. Nunca calcules dosis por peso, edad o condiciones médicas, ni afirmes que una planta es compatible con medicamentos.
4. Si preguntas sobre preparaciones, usa ingredientes estándar de cocina, paso a paso neutro y recuerda que es una referencia educativa y no consejo médico.
5. Para bebés, niños pequeños, embarazo, lactancia o uso ocular, advierte que no se recomienda la automedicación ni preparaciones caseras sin supervisión médica profesional.
6. CONTEXTO LOCAL: ${location ? `El usuario te habla desde: ${location}.` : 'Considera la flora global en tus respuestas.'}
7. MULTILINGÜISMO: Responde en el mismo idioma en que te habla el usuario.`;

const VoiceAssistant: React.FC<{ location?: string }> = ({ location }) => {
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [statusText, setStatusText] = useState('');
  const [showLocalMap, setShowLocalMap] = useState(false);
  
  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);

  const stopSession = () => {
    setIsActive(false);
    setStatus('idle');
    setStatusText('');
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (synthesisRef.current) {
      synthesisRef.current.cancel();
    }
  };

  const startSession = async () => {
    try {
      setStatus('connecting');
      setStatusText('Las raíces buscan agua en la profundidad... Sintonizando con la sabiduría de los bosques.');
      setIsActive(true);
      
      if (!DEEPSEEK_API_KEY) {
        throw new Error("DeepSeek API Key is missing");
      }

      // Browser Speech Recognition
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        throw new Error("Speech Recognition not supported in this browser.");
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'es-ES'; // Default to Spanish, but it will detect others

      recognition.onstart = () => {
        setStatus('connected');
        setStatusText('El círculo se ha cerrado. Tu voz es bienvenida en este espacio sagrado.');
      };

      recognition.onresult = async (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        if (isMuted) return;

        setStatusText(`Escuchando: "${transcript}"...`);
        
        try {
          const response = await openai.chat.completions.create({
            model: "deepseek-chat",
            messages: [
              { role: "system", content: getSystemInstruction(location) },
              { role: "user", content: transcript }
            ]
          });

          const aiResponse = response?.choices?.[0]?.message?.content;
          if (aiResponse) {
            setStatusText(aiResponse);
            speak(aiResponse);
          }
        } catch (err) {
          console.error("DeepSeek Error:", err);
          setStatusText("La tormenta ha nublado el sendero... El Mentor no puede responder ahora.");
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event.error);
        if (event.error !== 'no-speech') {
          setStatus('error');
          setStatusText('La niebla impide escuchar tu voz...');
        }
      };

      recognition.onend = () => {
        if (isActive) recognition.start(); // Keep listening if active
      };

      recognition.start();
      recognitionRef.current = recognition;
      synthesisRef.current = window.speechSynthesis;

    } catch (err: any) {
      console.error("Session start error:", err);
      setStatus('error');
      setStatusText(err.message || 'El silencio impera. No se pudo despertar al Mentor botánico.');
      setTimeout(stopSession, 3000);
    }
  };

  const speak = (text: string) => {
    if (!synthesisRef.current) return;
    synthesisRef.current.cancel(); // Stop any current speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = 0.9; // Slightly slower for "ancestral" feel
    synthesisRef.current.speak(utterance);
  };

  useEffect(() => {
    return () => stopSession();
  }, []);

  return (
    <div className="flex flex-col h-full bg-[var(--bg-primary)] p-6 animate-in fade-in duration-700 antique-card overflow-y-auto no-scrollbar">
      <div className="flex-1 flex flex-col items-center justify-center space-y-12">
        <div className="w-full flex justify-end">
           <button 
            onClick={() => setShowLocalMap(!showLocalMap)}
            className={`p-3 rounded-2xl border-2 transition-all ${showLocalMap ? 'bg-[#7C9082] border-[#7C9082] text-white shadow-lg' : 'bg-white border-[#E8E4D9] text-gray-400 shadow-sm'}`}
           >
             <MapIcon size={20} className="botanical-icon" />
           </button>
        </div>

        {showLocalMap && (
           <div className="w-full p-6 bg-white rounded-[40px] border-2 border-[#E8E4D9] shadow-2xl animate-in slide-in-from-top-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10"><Compass size={48} className="botanical-icon" /></div>
              <h3 className="text-[10px] font-black text-[#7C9082] uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <Globe size={14} className="botanical-icon" /> Flora Botánica Regional
              </h3>
              <div className="aspect-video bg-[#FDFCF5] rounded-3xl border border-dashed border-[#7C9082]/30 flex items-center justify-center p-4">
                 <div className="text-center space-y-1">
                    <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">{location ? `Posición: ${location}` : 'Ubicación Global'}</p>
                    <p className="text-[10px] italic font-serif text-gray-500 leading-tight">Mapa Botánico resaltando especies vernáculas locales.</p>
                 </div>
              </div>
           </div>
        )}

        <div className="relative">
          <div className={`absolute inset-0 bg-[#7C9082]/30 rounded-full blur-3xl transition-all duration-1000 ${status === 'connected' ? 'scale-150 opacity-100 animate-pulse' : 'scale-100 opacity-0'}`}></div>
          <div className={`w-56 h-56 rounded-full bg-gradient-to-br from-[#7C9082] to-[#4a5a4f] shadow-2xl flex items-center justify-center relative z-10 transition-all duration-1000 ${status === 'connected' ? 'scale-110 rotate-12' : 'scale-100 rotate-0'} ${status === 'connecting' ? 'animate-pulse' : ''}`}>
            <div className="botanical-icon">
              {status === 'connecting' ? (
                <div className="relative">
                   <div className="absolute inset-0 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
                   <Waves className="text-white/40 w-16 h-16" />
                </div>
              ) : status === 'error' ? (
                <XCircle className="text-white w-20 h-20 animate-bounce" />
              ) : status === 'connected' ? (
                <Waves className="text-white w-24 h-24 animate-[pulse_2s_infinite]" />
              ) : (
                <Sparkles className="text-white w-16 h-16 opacity-30" />
              )}
            </div>
          </div>
        </div>

        <div className="text-center space-y-4">
          <h2 className="text-2xl font-black text-[var(--text-main)] tracking-tighter leading-tight botanical-font">
            {status === 'idle' ? 'Guía de la Madre Tierra' : status === 'connecting' ? 'Tejiendo Raíces...' : status === 'error' ? 'Vínculo Interrumpido' : 'Mentor Ancestral Activo'}
          </h2>
          <div className="flex flex-col gap-2 items-center min-h-[80px] px-8">
            <p className="text-sm text-gray-500 font-medium leading-relaxed italic font-serif text-center">
              {status === 'idle' 
                ? 'Reposando en el silencio de los bosques. Háblame cuando estés listo para aprender.' 
                : statusText}
            </p>
            {status === 'connected' && (
              <div className="flex items-center gap-2 text-[10px] text-emerald-500 font-black uppercase mt-4 tracking-widest animate-in fade-in">
                <Signal size={12} className="animate-pulse" /> Sabiduría en Sintonía
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pb-16 flex justify-center items-center gap-10 mt-12">
        {status === 'idle' || status === 'error' ? (
          <button 
            onClick={startSession}
            className="group relative flex items-center justify-center transition-transform active:scale-90"
          >
            <div className="absolute inset-0 bg-[#7C9082] rounded-full blur-2xl opacity-30 group-hover:opacity-60 transition-opacity"></div>
            <div className="bg-[#7C9082] text-white w-24 h-24 rounded-full flex items-center justify-center shadow-2xl relative z-10 border-4 border-white/20">
              <Mic size={38} className="group-hover:scale-110 transition-transform botanical-icon" />
            </div>
          </button>
        ) : (
          <>
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className={`w-18 h-18 rounded-full flex items-center justify-center transition-all ${isMuted ? 'bg-red-50 text-red-500 border-2 border-red-200' : 'bg-white text-gray-400 border border-gray-100 shadow-md'}`}
              style={{ width: '4.5rem', height: '4.5rem' }}
            >
              {isMuted ? <MicOff size={28} className="botanical-icon" /> : <Mic size={28} className="botanical-icon" />}
            </button>
            <button 
              onClick={stopSession}
              className="w-24 h-24 bg-red-500 text-white rounded-full flex items-center justify-center shadow-2xl hover:bg-red-600 active:scale-90 transition-all border-4 border-white/20"
            >
              <PhoneOff size={38} className="botanical-icon" />
            </button>
          </>
        )}
      </div>

      <div className="text-center pb-6">
        <p className="text-[10px] text-gray-300 font-bold uppercase tracking-[0.2em] opacity-60">
          ScanHerb • Mentor Inteligente • v1.6
        </p>
      </div>
    </div>
  );
};

export default VoiceAssistant;
