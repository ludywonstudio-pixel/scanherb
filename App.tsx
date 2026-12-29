
import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import Layout from './components/Layout';
import PlantScanner, { ScanFeedbackBanner } from './components/PlantScanner';
import AlchemicalCabinet from './components/AlchemicalCabinet';
import Codex from './components/Codex';
import SymptomFinder from './components/SymptomFinder';
import Onboarding from './components/Onboarding';
import MyRemediesScreen from './components/MyRemediesScreen';
import HerbiGarden from './components/HerbiGarden';
import AlchemyCalendar from './components/AlchemyCalendar';
import AlchemicalSynthesizer from './components/AlchemicalSynthesizer';
import Toast, { ToastMessage, ToastType } from './components/Toast';
import { ViewType, HistoryItem, PlantAnalysis, FavoriteCategory, UserProfile, AlchemicalSynthesis, Ingredient, CapturedPlantPhoto, ScanQuotaStatus } from './types';
import Profile from './components/Profile';
import SafetyGuardian from './components/SafetyGuardian';
import { analyzePlantImage, identifyPlantMultiOrgan, analyzePlantByName, fetchScanQuota, PlantNameSearchResult, PlantScanError } from './services/aiService';
import { initRevenueCat, getSubscriptionStatus, purchasePremium, ScanHerbPlan } from './services/paymentService';
import AppSecConsent from './components/AppSecConsent';
import PlantCandidateSelector from './components/PlantCandidateSelector';
import PricingModal from './components/PricingModal';
import AuthOverlay from './components/AuthOverlay';
import { BotanicalLoader } from './components/BotanicalLoader';
import { supabase } from './lib/supabase';
import LevelBadge from './components/LevelBadge';
import { safeStorage } from './lib/safeStorage';
import { encodeProfilePayload, decodeProfilePayload } from './services/preparationUtils';
import { Target, Plus, X, Sparkles, Activity, ShieldCheck, Baby, Droplets, HeartPulse, ShieldAlert, Zap, Star, Award, BrainCircuit, Crown } from 'lucide-react';

// Basic XOR encryption for AppSec demo (In production, use Web Crypto API)
const crypt = (text: string, key: string) => {
  return text.split('').map((char, i) => 
    String.fromCharCode(char.charCodeAt(0) ^ key.charCodeAt(i % key.length))
  ).join('');
};

const normalizeLegacyPlanTier = (profile: UserProfile): UserProfile => {
  const rawTier = (profile as any)?.planTier;
  if (rawTier === 'pro_family' || rawTier === 'founder') {
    return { ...profile, subscriptionStatus: 'premium', planTier: 'pro_annual' };
  }
  return profile;
};

const checkDailyStreak = (rawProfile: UserProfile): UserProfile => {
  const profile = normalizeLegacyPlanTier(rawProfile);
  const now = new Date();
  const lastActiveDate = profile.lastActive ? new Date(profile.lastActive) : null;
  
  if (!lastActiveDate) {
    return { ...profile, streak: 1, lastActive: now.getTime() };
  }
  
  const diffTime = now.getTime() - lastActiveDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return profile;
  } else if (diffDays <= 1) {
    return { ...profile, streak: profile.streak + 1, lastActive: now.getTime() };
  } else {
    return { ...profile, streak: 1, lastActive: now.getTime() };
  }
};

const SECRET_SALT = "ScanHerb_AppSec_v1";

const App: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<PlantAnalysis | null>(null);
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [abortController, setAbortController] = useState<AbortController | null>(null);
  const [userLocation, setUserLocation] = useState<string | undefined>(undefined);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showConsent, setShowConsent] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [candidates, setCandidates] = useState<PlantNameSearchResult['candidates']>([]);
  const [scanQuota, setScanQuota] = useState<ScanQuotaStatus | null>(null);
  const [scanFeedback, setScanFeedback] = useState<ScanFeedbackBanner | null>(null);
  
  const [newGoal, setNewGoal] = useState('');

  const addToast = (message: string, type: ToastType = 'info', actionLabel?: string, onAction?: () => void) => {
    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    setToasts(prev => [...prev, { id, message, type, actionLabel, onAction }]);
    setTimeout(() => removeToast(id), 5000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleGeolocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation(`Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)}`);
        },
        (error) => {
          console.warn("Geolocation denied by user", error);
          addToast("Filtro regional desactivado por falta de permisos", 'info');
        }
      );
    }
  };

  const handleUpgrade = async (plan: ScanHerbPlan) => {
    if (!userProfile) return;

    try {
      const status = await purchasePremium(plan);
      if (status === 'premium') {
        const tierMap: Record<ScanHerbPlan, UserProfile['planTier']> = {
          monthly: 'pro_monthly',
          annual: 'pro_annual',
        };
        setUserProfile((prev) =>
          prev
            ? {
                ...prev,
                subscriptionStatus: 'premium',
                planTier: tierMap[plan],
                karma: prev.karma + (plan === 'annual' ? 1000 : 200),
              }
            : null
        );
        setShowPricing(false);
        setScanFeedback(null);
        addToast('¡Suscripción ScanHerb Pro Activada!', 'success');
      }
    } catch (e: any) {
      if (!e?.userCancelled) {
        addToast(e?.message || 'Error al procesar la compra en Google Play', 'info');
      }
    }
  };

  useEffect(() => {
    // Supabase Session Listener
    try {
      supabase.auth.getSession()
        .then(({ data: { session } }) => {
          setSession(session);
          if (session?.user) {
            initRevenueCat(session.user.id)
              .then(() => {
                checkSubscription();
              })
              .catch(err => {
                console.warn("RevenueCat initialization after session failed:", err);
              });
          } else {
            initRevenueCat().catch(err => console.warn("RevenueCat default init failed:", err));
          }
        })
        .catch(err => {
          console.warn("Supabase auth session fetch failed on mount:", err);
          initRevenueCat().catch(e => console.warn(e));
        });
    } catch (e) {
      console.warn("Synchronous error during Supabase session fetch:", e);
      initRevenueCat().catch(err => console.warn(err));
    }

    let authSubscription: { unsubscribe: () => void } | null = null;
    try {
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        if (session?.user) {
          initRevenueCat(session.user.id)
            .then(() => {
              checkSubscription();
            })
            .catch(err => {
              console.warn("RevenueCat init on auth change failed:", err);
            });
        }
      });
      authSubscription = subscription;
    } catch (e) {
      console.warn("Failed to subscribe to auth state changes:", e);
    }

    return () => {
      if (authSubscription) {
        try {
          authSubscription.unsubscribe();
        } catch (e) {
          console.warn("Failed to unsubscribe from auth listener:", e);
        }
      }
    };
  }, []);

  const checkSubscription = async () => {
    const status = await getSubscriptionStatus();
    if (status === 'premium') {
      setUserProfile((prev) => (prev && prev.subscriptionStatus !== 'premium' ? { ...prev, subscriptionStatus: 'premium' } : prev));
    }
  };

  useEffect(() => {
    // Always persist locally immediately so reloads keep diary/favorites even when offline
    saveToLocal();
    if (session?.user && userProfile && !isLoadingProfile) {
      syncToCloud();
    }
  }, [userProfile, history, session, isLoadingProfile]);

  useEffect(() => {
    if (!userProfile || isLoadingProfile) return;
    fetchScanQuota(userProfile).then((q) => {
      if (q) setScanQuota(q);
    });
  }, [userProfile?.subscriptionStatus, userProfile?.planTier, session?.user?.id, isLoadingProfile]);

  const saveToLocal = () => {
    if (!userProfile) return;
    try {
      const secureData = encodeProfilePayload(JSON.stringify(userProfile), SECRET_SALT);
      safeStorage.setItem('scanherb_user_profile_secure_v2', secureData);
      safeStorage.setItem('scanherb_history_v1', JSON.stringify(history));
    } catch (e) {
      console.warn("Could not save to local storage", e);
    }
  };

  const syncToCloud = async (profileData = userProfile, historyData = history) => {
    if (!session?.user || !profileData) return;
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({ 
          id: session.user.id, 
          user_profile: profileData,
          history_data: historyData,
          updated_at: new Date().toISOString()
        });
      if (error) console.error("Cloud Sync Error", error);
    } catch (e) {
      console.error("Supabase sync failed", e);
    }
  };

  useEffect(() => {
    // Initial Load Logic
    const loadData = async () => {
      setIsLoadingProfile(true);
      try {
        // 1. Try Supabase first if session exists
        let currentSession = null;
        try {
          const sessionRes = await supabase.auth.getSession();
          currentSession = sessionRes.data?.session;
        } catch (authError) {
          console.warn("Supabase auth session fetch failed or restricted", authError);
        }

        if (currentSession?.user) {
          setSession(currentSession);
          try {
            const { data, error } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', currentSession.user.id)
              .single();
              
            if (data && !error && data.user_profile) {
              setUserProfile(checkDailyStreak(data.user_profile));
              setHistory(data.history_data || []);
              
              // Sync current local to cloud to ensure consistency if local is newer
              syncToCloud(data.user_profile, data.history_data || []);
              
              const consentGiven = safeStorage.getItem('scanherb_legal_consent_v1');
              if (!consentGiven) setShowConsent(true);
              else handleGeolocation();
              return;
            } else {
              // First time login or no data in cloud - sync local to cloud
              const savedProfileEnc = safeStorage.getItem('scanherb_user_profile_secure_v2');
              if (savedProfileEnc) {
                const decrypted = JSON.parse(decodeProfilePayload(savedProfileEnc, SECRET_SALT));
                setUserProfile(checkDailyStreak(decrypted));
                const savedHist = safeStorage.getItem('scanherb_history_v1');
                const histParsed = savedHist ? JSON.parse(savedHist) : [];
                setHistory(histParsed);
                
                // Force sync
                syncToCloud(decrypted, histParsed);
              }
            }
          } catch (dbError) {
            console.error("Failed to load profile from database", dbError);
          }
        }

        // 2. Fallback to LocalStorage
        const savedProfileEnc = safeStorage.getItem('scanherb_user_profile_secure_v2');
        const legacyProfile = safeStorage.getItem('scanherb_user_profile_secure');
        
        if (savedProfileEnc) {
          try {
            const decrypted = decodeProfilePayload(savedProfileEnc, SECRET_SALT);
            const profile = JSON.parse(decrypted); 
            setUserProfile(checkDailyStreak(profile));
            const savedHistory = safeStorage.getItem('scanherb_history_v1');
            if (savedHistory) setHistory(JSON.parse(savedHistory));
          } catch (e) {
            console.warn("Decryption of profile failed", e);
          }
        } else if (legacyProfile) {
          try {
            const profile = JSON.parse(atob(legacyProfile));
            setUserProfile(checkDailyStreak(profile));
            safeStorage.removeItem('scanherb_user_profile_secure');
          } catch (e) {
            console.warn("Parsing legacy profile failed", e);
          }
        }

        const consentGiven = safeStorage.getItem('scanherb_legal_consent_v1');
        if (!consentGiven) setShowConsent(true);
        else handleGeolocation();
      } catch (err) {
        console.error("Critical error in loadData", err);
      } finally {
        setIsLoadingProfile(false);
      }
    };

    loadData();
  }, []);

  const handleConsentAccept = () => {
    try {
      safeStorage.setItem('scanherb_legal_consent_v1', 'true');
    } catch (e) {
      console.warn("Saving consent failed", e);
    }
    setShowConsent(false);
    handleGeolocation();
    addToast("Descargo legal aceptado", 'success');
  };

  const handleNameSearch = async (name: string) => {
    const controller = new AbortController();
    setAbortController(controller);
    setIsAnalyzing(true);
    setTempImage(null);
    setCandidates([]);
    try {
      const result = await analyzePlantByName(name, userLocation, userProfile || undefined, i18n.language);
      if (!controller.signal.aborted) {
        if (result.isAmbiguous && result.candidates) {
          setCandidates(result.candidates);
        } else if (result.analysis) {
          setSelectedAnalysis(result.analysis);
        }
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Identification cancelled by user');
        return;
      }
      console.error("Identification error:", error);
      addToast(t('error.generic_ai', "La firma molecular es compleja. Reintenta la búsqueda."), 'error');
    } finally {
      if (!controller.signal.aborted) {
        setIsAnalyzing(false);
        setAbortController(null);
      }
    }
  };

  const handleSelectCandidate = async (scientificName: string) => {
    setCandidates([]);
    await handleNameSearch(scientificName);
  };

  const handleIdentifyMultiOrgan = async (photos: CapturedPlantPhoto[]) => {
    const controller = new AbortController();
    setAbortController(controller);
    setIsAnalyzing(true);
    setScanFeedback(null);
    setCandidates([]);
    setTempImage(photos[0]?.previewUrl || null);
    try {
      const res = await identifyPlantMultiOrgan(photos, {
        locationContext: userLocation,
        profile: userProfile || undefined,
        language: i18n.language,
      });
      if (controller.signal.aborted) return;

      if (res.quota) setScanQuota(res.quota);

      if (res.status === 'identified' && res.analysis) {
        setSelectedAnalysis(res.analysis);
        return;
      }

      if (res.status === 'ambiguous' && res.candidates?.length) {
        setCandidates(res.candidates);
        return;
      }

      if (res.status === 'low_confidence') {
        setScanFeedback({
          type: 'LOW_CONFIDENCE',
          message:
            res.message ||
            'La certeza es muy baja para confirmar la especie. Añade una vista más nítida de la hoja o flor.',
          topScore: res.topScore,
        });
        return;
      }

      if (res.status === 'not_a_plant') {
        setScanFeedback({
          type: 'NOT_A_PLANT',
          message:
            res.message ||
            'No se detectó una planta reconocible. Intenta con buena luz natural y enfoque cercano.',
        });
      }
    } catch (error: any) {
      if (error?.name === 'AbortError') return;
      console.error('Multi-organ identification error:', error);

      if (error instanceof PlantScanError) {
        if (error.quota) setScanQuota(error.quota);
        setScanFeedback({
          type: error.code,
          message: error.message,
          topScore: error.topScore,
        });
        if (error.code === 'QUOTA_EXCEEDED') {
          addToast(error.message, 'info', 'Ver planes', () => setShowPricing(true));
        } else {
          addToast(error.message, 'error');
        }
      } else {
        const msg = error?.message || 'No se pudo completar el análisis botánico.';
        setScanFeedback({ type: 'UPSTREAM_ERROR', message: msg });
        addToast(msg, 'error');
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsAnalyzing(false);
        setAbortController(null);
      }
    }
  };

  const handleIdentify = async (base64: string) => {
    const controller = new AbortController();
    setAbortController(controller);
    setIsAnalyzing(true);
    setScanFeedback(null);
    setTempImage(`data:image/jpeg;base64,${base64}`);
    try {
      const result = await analyzePlantImage(base64, userLocation, userProfile || undefined, i18n.language);
      if (!controller.signal.aborted) {
        setSelectedAnalysis(result);
      }
    } catch (error: any) {
      if (error?.name === 'AbortError') {
        console.log('Identification cancelled by user');
        return;
      }
      console.error("Identification error:", error);

      if (error instanceof PlantScanError) {
        if (error.quota) setScanQuota(error.quota);
        setScanFeedback({
          type: error.code,
          message: error.message,
          topScore: error.topScore,
        });
        addToast(error.message, error.code === 'QUOTA_EXCEEDED' ? 'info' : 'error');
      } else {
        const msg = error?.message || 'No se pudo completar la identificación. Revisa la luz e inténtalo nuevamente.';
        setScanFeedback({ type: 'UPSTREAM_ERROR', message: msg });
        addToast(msg, 'error');
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsAnalyzing(false);
        setAbortController(null);
      }
    }
  };

  const handleCancelIdentify = () => {
    if (abortController) {
      abortController.abort();
    }
    setIsAnalyzing(false);
    setAbortController(null);
    setTempImage(null);
    addToast("Escaneo cancelado", 'info');
  };

  const saveToHistory = (category: FavoriteCategory) => {
    if (!selectedAnalysis) return;
    
    // Monetization Strategy: Limitar historial a 5 para usuarios gratuitos
    if (false && userProfile?.subscriptionStatus === 'free' && history.length >= 5) {
      addToast(
        "Tu Codex está lleno (Límite: 5). Expándelo al infinito con Premium.", 
        'info', 
        'Mejorar', 
        () => setShowPricing(true)
      );
      return;
    }

    const newItem: HistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      imageUrl: tempImage || '',
      analysis: selectedAnalysis,
      category: category,
    };
    setHistory(prev => [newItem, ...prev]);
    addKarma(25);
    addToast(
      "Guardado en tu Codex (+25 Karma)", 
      'success',
      'Ver Codex',
      () => navigate('/library')
    );
  };

  const savePlantsBatchToHistory = (plants: PlantAnalysis[]) => {
    if (!plants.length) return;
    let added = 0;
    setHistory((prev) => {
      const existing = new Set(prev.map((h) => h.analysis.scientificName.toLowerCase()));
      const newItems: HistoryItem[] = [];
      plants.forEach((plant) => {
        const key = plant.scientificName.toLowerCase();
        if (!existing.has(key)) {
          existing.add(key);
          newItems.push({
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            timestamp: Date.now(),
            imageUrl: '',
            analysis: plant,
            category: 'General',
          });
        }
      });
      added = newItems.length;
      return [...newItems, ...prev];
    });
    if (added > 0) {
      addKarma(added * 15);
    }
    addToast(
      added > 0 ? `${added} planta(s) guardadas en Favoritos` : 'Estas plantas ya estaban en tu Codex',
      'success',
      'Ver Codex',
      () => navigate('/library')
    );
  };

  const addKarma = (amount: number) => {
    setUserProfile((prev) => {
      if (!prev) return prev;
      const newKarma = prev.karma + amount;
      const newLevel = Math.floor(newKarma / 500) + 1;
      return {
        ...prev,
        karma: newKarma,
        level: newLevel,
      };
    });
  };

  const saveSynthesis = (synthesis: AlchemicalSynthesis & { id: string; timestamp: number; ingredients: Ingredient[] }) => {
    setUserProfile((prev) => {
      if (!prev) return prev;
      return { ...prev, savedSyntheses: [synthesis, ...(prev.savedSyntheses || [])] };
    });
    addToast("Fórmula guardada en tu Codex Maestro", 'success');
  };

  const addGoal = () => {
    if (!newGoal.trim()) return;
    const goalText = newGoal.trim();
    setUserProfile((prev) =>
      prev ? { ...prev, interests: [...prev.interests, goalText] } : prev
    );
    setNewGoal('');
  };

  const removeGoal = (index: number) => {
    setUserProfile((prev) =>
      prev ? { ...prev, interests: prev.interests.filter((_, i) => i !== index) } : prev
    );
  };

  const handleOnboardingComplete = (completedProfile: UserProfile, selectedPlan?: ScanHerbPlan) => {
    try {
      safeStorage.setItem('scanherb_legal_consent_v1', 'true');
    } catch (e) {
      console.warn('Saving consent failed', e);
    }
    setShowConsent(false);
    setUserProfile({
      ...completedProfile,
      acceptedTerms: true,
      legalConsentVersion: '2026.1',
      legalConsentTimestamp: Date.now(),
      onboardingComplete: true,
    });
    handleGeolocation();
    if (selectedPlan) {
      setTimeout(() => {
        purchasePremium(selectedPlan)
          .then((status) => {
            if (status === 'premium') {
              setUserProfile((prev) =>
                prev
                  ? {
                      ...prev,
                      subscriptionStatus: 'premium',
                      planTier: selectedPlan === 'annual' ? 'pro_annual' : 'pro_monthly',
                      karma: prev.karma + (selectedPlan === 'annual' ? 1000 : 200),
                    }
                  : null
              );
              addToast('¡Suscripción ScanHerb Pro Activada!', 'success');
            }
          })
          .catch((e: any) => {
            if (!e?.userCancelled) {
              addToast(e?.message || 'Error al procesar la compra en Google Play', 'info');
            }
          });
      }, 150);
    }
  };

  if (isLoadingProfile) return null;

  // Navigation Logic with Persistence and Onboarding Check
  if (!userProfile || !userProfile.onboardingComplete) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  const pageVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 }
  };

  const navItems = [
    { id: 'home', path: '/home', label: t('nav.scanner', 'Escáner') },
    { id: 'library', path: '/library', label: t('nav.codex', 'Codex') },
    { id: 'cabinet', path: '/cabinet', label: t('nav.lab', 'Lab') },
    { id: 'calendar', path: '/calendar', label: t('nav.alchemy', 'Alquimia') },
  ];

  return (
    <Layout 
      isDark={false} 
      showHeader={!selectedAnalysis && !isAnalyzing}
      hideNav={!!selectedAnalysis}
      onShowPricing={() => setShowPricing(true)}
    >
      <Toast toasts={toasts} removeToast={removeToast} />
      
      {showConsent && <AppSecConsent onAccept={handleConsentAccept} />}
      <PricingModal 
        isOpen={showPricing} 
        onClose={() => setShowPricing(false)} 
        onUpgrade={handleUpgrade} 
      />

      <AuthOverlay 
        isOpen={showAuth} 
        onClose={() => setShowAuth(false)} 
        onSuccess={(s) => setSession(s)}
      />

      {candidates && candidates.length > 0 && (
        <PlantCandidateSelector 
          candidates={candidates} 
          onSelect={handleSelectCandidate} 
          onClose={() => setCandidates([])} 
        />
      )}
      
      {/* Persisted Result Overlay/Route */}
      <AnimatePresence>
        {selectedAnalysis && (
          <motion.div 
            key="result-overlay"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[150] bg-white pointer-events-auto"
          >
            <AlchemicalCabinet
              analysis={selectedAnalysis}
              imageUrl={tempImage || undefined}
              onBack={() => { setSelectedAnalysis(null); setTempImage(null); }}
              onSave={saveToHistory}
              onUpdateProfile={setUserProfile}
              userProfile={userProfile}
              onShowPricing={() => setShowPricing(true)}
              onAddKarma={addKarma}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {isAnalyzing && (
          <motion.div 
            key="loader-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-white"
          >
             <PlantScanner 
               onImageCapture={() => {}} 
               onNameSearch={() => {}}
               isProcessing={true} 
               onCancel={handleCancelIdentify}
               userProfile={userProfile!}
               onUpdateProfile={setUserProfile}
               setShowPricing={() => setShowPricing(true)}
             />
          </motion.div>
        )}
      </AnimatePresence>

      <Routes location={location}>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={
          <motion.div {...pageVariants}>
            <PlantScanner 
              onImageCapture={handleIdentify} 
              onMultiOrganCapture={handleIdentifyMultiOrgan}
              onNameSearch={handleNameSearch}
              isProcessing={false} 
              onCancel={handleCancelIdentify}
              userProfile={userProfile!}
              onUpdateProfile={setUserProfile}
              setShowPricing={() => setShowPricing(true)}
              scanQuota={scanQuota}
              scanFeedback={scanFeedback}
              onClearFeedback={() => setScanFeedback(null)}
            />
          </motion.div>
        } />
        <Route path="/library" element={
          <motion.div {...pageVariants}>
            <Codex 
              history={history} 
              onSelectItem={(item) => { setSelectedAnalysis(item.analysis); setTempImage(item.imageUrl); }}
              onClearHistory={() => { if(confirm(t('common.confirm_clear', "¿Vaciar Codex?"))) setHistory([]); }}
              onUpdateHistory={setHistory}
              userProfile={userProfile!}
              onUpdateProfile={setUserProfile}
            />
          </motion.div>
        } />
        <Route path="/cabinet" element={
          <motion.div {...pageVariants}>
            <MyRemediesScreen userProfile={userProfile} history={history} onUpdateProfile={setUserProfile} />
          </motion.div>
        } />
        <Route path="/calendar" element={
          <motion.div {...pageVariants}>
            <AlchemyCalendar 
              userProfile={userProfile!} 
              onUpdateProfile={setUserProfile}
              onAddKarma={addKarma}
            />
          </motion.div>
        } />
        <Route path="/companion" element={
          <motion.div {...pageVariants}>
            <HerbiGarden 
              userProfile={userProfile!} 
              history={history} 
              onUpdateProfile={setUserProfile} 
              locationContext={userLocation}
              onAddKarma={addKarma}
              onShowPricing={() => setShowPricing(true)}
            />
          </motion.div>
        } />
        <Route path="/synthesizer" element={
          <motion.div {...pageVariants}>
            <AlchemicalSynthesizer 
              userProfile={userProfile!} 
              history={history} 
              onAddKarma={addKarma}
              onShowPricing={() => setShowPricing(true)}
              onSaveSynthesis={saveSynthesis}
            />
          </motion.div>
        } />
        <Route path="/search" element={
          <motion.div {...pageVariants}>
            <SymptomFinder 
              onSelectPlant={(p) => { setSelectedAnalysis(p); addKarma(10); }} 
              onSaveBatch={savePlantsBatchToHistory}
              location={userLocation} 
              profile={userProfile} 
              onUpdateProfile={setUserProfile}
            />
          </motion.div>
        } />
        <Route path="/profile" element={
          <motion.div {...pageVariants}>
            <Profile 
              userProfile={userProfile!} 
              onUpdateProfile={setUserProfile} 
              historyCount={history.length}
              onShowPricing={() => setShowPricing(true)}
              onShowAuth={() => setShowAuth(true)}
              session={session}
            />
          </motion.div>
        } />
        <Route path="/safety" element={
          <motion.div {...pageVariants}>
            <SafetyGuardian />
          </motion.div>
        } />
      </Routes>
    </Layout>
  );
};

export default App;
