import React, { useState } from 'react';
import { Recipe, UserProfile } from '../types';
import { Scale, Sparkles, Zap, ClipboardList, X, Info } from 'lucide-react';
import LegalDisclaimer from './LegalDisclaimer';
import { getPlantImage } from '../lib/botanyUtils';

const MedicinalCabinet: React.FC<{ userProfile?: UserProfile }> = () => {
  const [activeCategory, setActiveCategory] = useState<string>('Todos');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const recipes: Recipe[] = [];

  const filteredRecipes = activeCategory === 'Todos' ? recipes : recipes.filter((r) => r.category === activeCategory);

  return (
    <div className="p-6 pb-32 antique-card h-full overflow-y-auto no-scrollbar parchment-texture space-y-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-black text-[#4A5D50] tracking-tighter botanical-font uppercase">Archivo Tradicional</h2>
        <p className="text-[10px] font-black uppercase text-gray-600 tracking-[0.3em]">Biblioteca Cultural de Infusiones</p>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
        {['Todos', 'Infusiones', 'Cocina Botánica', 'Aromaterapia'].map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-5 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all border-2 ${
              activeCategory === cat ? 'bg-[#4A5D50] border-[#4A5D50] text-white shadow-lg' : 'bg-white border-[#E8E4D9] text-gray-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8">
        {filteredRecipes.map((recipe) => (
          <div key={recipe.id} className="bg-white rounded-[40px] overflow-hidden border-2 border-[#E8E4D9] shadow-xl flex flex-col group">
            <div className="relative h-48 overflow-hidden">
              <img src={recipe.imageUrl || undefined} alt={recipe.name} className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4">
                <span className="text-[8px] font-black uppercase tracking-widest bg-white/90 text-[#4A5D50] px-4 py-1.5 rounded-full shadow-lg border border-[#E8E4D9]">
                  {recipe.category}
                </span>
              </div>
            </div>

            <div className="p-7 space-y-5">
              <div className="space-y-1 text-left">
                <h4 className="font-black text-2xl uppercase tracking-tighter text-[#4A5D50] leading-tight botanical-font">{recipe.name}</h4>
                <p className="text-[11px] text-gray-600 italic font-serif leading-relaxed line-clamp-2">"{recipe.purpose}"</p>
              </div>

              <button
                onClick={() => setSelectedRecipe(recipe)}
                className="w-full py-4 bg-[#4A5D50] text-white rounded-[28px] text-[10px] font-black uppercase tracking-[0.25em] flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-all"
              >
                <ClipboardList size={18} /> Ver Guía Tradicional
              </button>
            </div>
          </div>
        ))}
      </div>

      <LegalDisclaimer variant="fixed" />

      {selectedRecipe && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-end justify-center">
          <div className="bg-white w-full max-w-md h-[90vh] rounded-t-[48px] flex flex-col shadow-2xl relative overflow-hidden">
            <div className="p-7 border-b border-[#E8E4D9] flex justify-between items-start shrink-0">
              <div className="space-y-1 text-left">
                <h3 className="text-2xl font-black text-[#4A5D50] botanical-font uppercase leading-tight">{selectedRecipe.name}</h3>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{selectedRecipe.category}</p>
              </div>
              <button onClick={() => setSelectedRecipe(null)} className="p-3 bg-gray-50 rounded-full text-gray-400">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar p-7 space-y-7 text-left">
              <div className="space-y-3">
                <h5 className="text-[10px] font-black uppercase text-[#4A5D50] tracking-widest flex items-center gap-2">
                  <Scale size={16} /> Ingredientes de Referencia
                </h5>
                <div className="space-y-2">
                  {selectedRecipe.ingredients.map((ing, i) => (
                    <div key={i} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <div>
                        <p className="text-[11px] font-black text-gray-700 uppercase">{ing.item}</p>
                        {ing.purpose && <p className="text-[10px] text-gray-500 italic">{ing.purpose}</p>}
                      </div>
                      <span className="text-[10px] font-black text-[#4A5D50]">{ing.quantity} {ing.unit}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h5 className="text-[10px] font-black uppercase text-[#4A5D50] tracking-widest flex items-center gap-2">
                  <Zap size={16} /> Paso a Paso
                </h5>
                <p className="text-xs text-gray-700 font-serif italic leading-relaxed bg-gray-50 p-5 rounded-[24px] border border-gray-100">
                  {selectedRecipe.preparation}
                </p>
              </div>

              <div className="p-5 bg-[#7C9082]/10 rounded-[28px] border border-[#7C9082]/20 space-y-2">
                <h5 className="text-[10px] font-black uppercase text-[#4A5D50] tracking-widest flex items-center gap-2">
                  <Info size={14} /> PROPORCIÓN TRADICIONAL DE REFERENCIA
                </h5>
                <p className="text-[11px] text-gray-700 font-serif italic leading-relaxed">
                  Las proporciones mostradas son referencias generales de cocina e infusión tradicional, no dosis médicas.
                </p>
              </div>

              <div className="p-6 bg-[#4A5D50] text-white rounded-[32px] space-y-2 shadow-lg">
                <div className="flex items-center gap-2 text-white/70">
                  <Sparkles size={14} />
                  <span className="text-[9px] font-black uppercase tracking-widest">Nota Cultural</span>
                </div>
                <p className="text-[11px] font-serif italic leading-relaxed">{selectedRecipe.masterNotes}</p>
              </div>

              <LegalDisclaimer variant="fixed" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicinalCabinet;
