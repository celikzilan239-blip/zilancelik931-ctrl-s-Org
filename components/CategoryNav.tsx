
import React, { useState } from 'react';
import { Shirt, Footprints, Scissors, Watch, SprayCan, Star, Briefcase, ChevronDown, Glasses, Layers, Dumbbell, CloudRain, ShoppingBag, Heart, PenTool, Gem } from 'lucide-react';
import { CategoryType, SubCategoryType, Language, Gender } from '../types';
import { CATEGORY_NAMES } from '../constants';

interface Props {
  onCategorySelect: (cat: CategoryType, sub?: string) => void;
  activeCategory: CategoryType | 'ALL';
  language: Language;
  gender: Gender;
}

const CategoryNav: React.FC<Props> = ({ onCategorySelect, activeCategory, language, gender }) => {
  const [showAccessories, setShowAccessories] = useState(false);
  const [showMakeup, setShowMakeup] = useState(false); // For Women

  // MEN Categories
  const MEN_CATS = [
    { type: CategoryType.SHIRT, icon: Shirt, color: 'bg-blue-100 text-blue-600' },
    { type: CategoryType.SUIT, icon: Briefcase, color: 'bg-slate-200 text-slate-800' },
    { type: CategoryType.PANTS, icon: Scissors, color: 'bg-amber-100 text-amber-600' },
    { type: CategoryType.SPORT, icon: Dumbbell, color: 'bg-orange-100 text-orange-600' },
    { type: CategoryType.SWEATER, icon: Layers, color: 'bg-indigo-100 text-indigo-600' },
    { type: CategoryType.TSHIRT, icon: Star, color: 'bg-red-100 text-red-600' },
    { type: CategoryType.COAT, icon: CloudRain, color: 'bg-sky-200 text-sky-700' },
    { type: CategoryType.SHOES, icon: Footprints, color: 'bg-stone-100 text-stone-600' },
    { type: CategoryType.GLASSES, icon: Glasses, color: 'bg-teal-100 text-teal-600' },
    { type: CategoryType.PERFUME, icon: SprayCan, color: 'bg-purple-100 text-purple-600' },
  ];

  // WOMEN Categories
  const WOMEN_CATS = [
    { type: CategoryType.DRESS, icon: Gem, color: 'bg-pink-100 text-pink-600' },
    { type: CategoryType.BLOUSE, icon: Shirt, color: 'bg-purple-100 text-purple-600' },
    { type: CategoryType.SKIRT, icon: Scissors, color: 'bg-rose-100 text-rose-600' },
    { type: CategoryType.PANTS, icon: Scissors, color: 'bg-amber-100 text-amber-600' },
    { type: CategoryType.HEELS, icon: Footprints, color: 'bg-red-100 text-red-600' },
    { type: CategoryType.SPORT, icon: Dumbbell, color: 'bg-orange-100 text-orange-600' },
    { type: CategoryType.COAT, icon: CloudRain, color: 'bg-sky-200 text-sky-700' },
    { type: CategoryType.BAG, icon: ShoppingBag, color: 'bg-emerald-100 text-emerald-600' },
    { type: CategoryType.GLASSES, icon: Glasses, color: 'bg-teal-100 text-teal-600' },
    { type: CategoryType.PERFUME, icon: SprayCan, color: 'bg-fuchsia-100 text-fuchsia-600' },
  ];

  const categories = gender === 'MEN' ? MEN_CATS : WOMEN_CATS;

  return (
    <div className="w-full py-6 overflow-x-auto bg-white border-b sticky top-16 z-30 shadow-sm">
      <div className="flex justify-start md:justify-center items-start gap-4 px-4 min-w-max">
        
        {/* Main Categories */}
        {categories.map((cat) => (
          <button
            key={cat.type}
            onClick={() => onCategorySelect(cat.type)}
            className={`flex flex-col items-center gap-2 group transition-all duration-300 ${activeCategory === cat.type ? 'scale-110' : 'hover:scale-105'}`}
          >
            <div className={`p-4 rounded-full ${cat.color} shadow-md transition-transform duration-500 group-hover:rotate-12`}>
              <cat.icon size={28} />
            </div>
            <span className="text-sm font-medium text-slate-700">{CATEGORY_NAMES[language][cat.type]}</span>
          </button>
        ))}

        {/* Women Specific: Makeup Dropdown */}
        {gender === 'WOMEN' && (
             <div 
             className="relative flex flex-col items-center gap-2 group cursor-pointer"
             onMouseEnter={() => setShowMakeup(true)}
             onMouseLeave={() => setShowMakeup(false)}
             onClick={() => onCategorySelect(CategoryType.MAKEUP)}
           >
             <div className={`p-4 rounded-full bg-rose-200 text-rose-700 shadow-md transition-transform duration-500 group-hover:rotate-12 ${activeCategory === CategoryType.MAKEUP ? 'scale-110 ring-2 ring-rose-400' : ''}`}>
               <PenTool size={28} />
             </div>
             <span className="text-sm font-medium text-slate-700 flex items-center">
               {CATEGORY_NAMES[language][CategoryType.MAKEUP]} <ChevronDown size={14} className="ml-1" />
             </span>
   
             {/* Sub Menu */}
             {showMakeup && (
               <div className="absolute top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-fade-in-down">
                 <div onClick={(e) => { e.stopPropagation(); onCategorySelect(CategoryType.MAKEUP, SubCategoryType.LIPSTICK); }} className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center gap-2 border-b border-slate-50">
                   <div className="w-2 h-2 rounded-full bg-red-500"></div> {CATEGORY_NAMES[language][SubCategoryType.LIPSTICK]}
                 </div>
                 <div onClick={(e) => { e.stopPropagation(); onCategorySelect(CategoryType.MAKEUP, SubCategoryType.MASCARA); }} className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center gap-2 border-b border-slate-50">
                   <div className="w-2 h-2 rounded-full bg-black"></div> {CATEGORY_NAMES[language][SubCategoryType.MASCARA]}
                 </div>
                 <div onClick={(e) => { e.stopPropagation(); onCategorySelect(CategoryType.MAKEUP, SubCategoryType.FOUNDATION); }} className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-amber-200"></div> {CATEGORY_NAMES[language][SubCategoryType.FOUNDATION]}
                 </div>
               </div>
             )}
           </div>
        )}

        {/* Accessories Dropdown */}
        <div 
          className="relative flex flex-col items-center gap-2 group cursor-pointer"
          onMouseEnter={() => setShowAccessories(true)}
          onMouseLeave={() => setShowAccessories(false)}
          onClick={() => onCategorySelect(CategoryType.ACCESSORY)}
        >
          <div className={`p-4 rounded-full bg-emerald-100 text-emerald-600 shadow-md transition-transform duration-500 group-hover:rotate-12 ${activeCategory === CategoryType.ACCESSORY ? 'scale-110 ring-2 ring-emerald-400' : ''}`}>
            <Watch size={28} />
          </div>
          <span className="text-sm font-medium text-slate-700 flex items-center">
            {CATEGORY_NAMES[language][CategoryType.ACCESSORY]} <ChevronDown size={14} className="ml-1" />
          </span>

          {/* Sub Menu */}
          {showAccessories && (
            <div className="absolute top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50 animate-fade-in-down">
              <div 
                onClick={(e) => { e.stopPropagation(); onCategorySelect(CategoryType.ACCESSORY, SubCategoryType.WALLET); }}
                className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center gap-2 border-b border-slate-50"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500"></div> {CATEGORY_NAMES[language][SubCategoryType.WALLET]}
              </div>
              <div 
                onClick={(e) => { e.stopPropagation(); onCategorySelect(CategoryType.ACCESSORY, SubCategoryType.BELT); }}
                className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center gap-2 border-b border-slate-50"
              >
                <div className="w-2 h-2 rounded-full bg-amber-500"></div> {CATEGORY_NAMES[language][SubCategoryType.BELT]}
              </div>
              <div 
                onClick={(e) => { e.stopPropagation(); onCategorySelect(CategoryType.ACCESSORY, SubCategoryType.SOCKS); }}
                className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center gap-2"
              >
                <div className="w-2 h-2 rounded-full bg-blue-500"></div> {CATEGORY_NAMES[language][SubCategoryType.SOCKS]}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default CategoryNav;
