import React, { useState, useEffect } from 'react';
import { ShoppingBag, Heart, User, Search, MapPin, Truck, ShieldCheck, Sparkles, CreditCard, Trash2, Star, CheckCircle, ArrowRight, Quote, ThumbsUp, UserPlus, LogIn, LogOut, X, Mail, Lock, Globe, Zap, Feather, Maximize2, Droplets, Calendar, History, ToggleLeft, ToggleRight, Tag, Percent, Ticket, Trophy, Gift, Target, Medal, Award, Flame, PersonStanding, Lightbulb, BookOpen, Camera, Moon, Instagram, Settings, Bell, Shield, Info, Calculator, Coins, RefreshCcw, Headphones, MessageCircle, Phone, HelpCircle, ChevronRight, Play, ZoomIn, Eye, Gem, Package, Plus, Minus, Loader2, TrendingUp, Clock, Users, Database } from 'lucide-react';
import { PRODUCTS, SHIPPING_OPTIONS, TESTIMONIALS, STATS, BRAND_LOGOS, DICTIONARY, SEASON_CONFIG, PERSONALIZED_TRENDS, LANG_CONFIG, EVOLUTION_PRODUCTS, DISCOUNT_RATE, COUPON_TIERS, LEVEL_CONFIG, DAILY_TASKS_MOCK, FASHION_DICTIONARY_TIPS, LOOKBOOK_IMAGES, MOCK_NOTIFICATIONS } from './constants';
import { Product, CartItem, CategoryType, Language, Season, Gender, UserLevel, GamificationTask, AppNotification } from './types';
import CategoryNav from './components/CategoryNav';
import AIStudio from './components/AIStudio';
import { fetchInstagramTrends } from './services/geminiService';
import { save, load, STORAGE_KEYS } from './services/storageService';
import { checkDbConnection } from './services/supabase';


// --- Wave Separator Component ---
const WaveSeparator = ({ color = 'text-white', className = '' }: { color?: string, className?: string }) => (
    <div className={`w-full overflow-hidden leading-[0] transform translate-y-px ${className}`}>
        <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none" className={`relative block w-[calc(100%+1.3px)] h-[60px] ${color} fill-current`}>
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"></path>
        </svg>
    </div>
);

export default function App() {
  const [activeCategory, setActiveCategory] = useState<CategoryType | 'ALL'>('ALL');
  const [activeSubCategory, setActiveSubCategory] = useState<string | undefined>(undefined);
  const [dbConnected, setDbConnected] = useState(false);
  
  // -- PERSISTENT STATE INITIALIZATION --
  const [cart, setCart] = useState<CartItem[]>(() => load(STORAGE_KEYS.CART, []));
  const [favorites, setFavorites] = useState<string[]>(() => load(STORAGE_KEYS.FAVORITES, []));
  const [dailyTasks, setDailyTasks] = useState<GamificationTask[]>(() => load(STORAGE_KEYS.TASKS, DAILY_TASKS_MOCK));
  
  // User Data Persistence
  const savedUser = load(STORAGE_KEYS.USER, { 
      name: "Ahmet Y.", 
      avatar: "https://randomuser.me/api/portraits/men/32.jpg", 
      xp: 0, 
      level: 'BRONZE' as UserLevel, 
      isLoggedIn: false 
  });

  const [isLoggedIn, setIsLoggedIn] = useState(savedUser.isLoggedIn);
  const [userName, setUserName] = useState(savedUser.name);
  const [userAvatar, setUserAvatar] = useState(savedUser.avatar);
  const [userXP, setUserXP] = useState(savedUser.xp);
  const [userLevel, setUserLevel] = useState<UserLevel>(savedUser.level);

  // Database Connection Check
  useEffect(() => {
      checkDbConnection().then(setDbConnected);
  }, []);

  // -- STATE EFFECTS FOR PERSISTENCE --
  useEffect(() => { save(STORAGE_KEYS.CART, cart); }, [cart]);
  useEffect(() => { save(STORAGE_KEYS.FAVORITES, favorites); }, [favorites]);
  useEffect(() => { save(STORAGE_KEYS.TASKS, dailyTasks); }, [dailyTasks]);
  useEffect(() => {
      save(STORAGE_KEYS.USER, { name: userName, avatar: userAvatar, xp: userXP, level: userLevel, isLoggedIn });
  }, [userName, userAvatar, userXP, userLevel, isLoggedIn]);


  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCartBouncing, setIsCartBouncing] = useState(false);
  const [isAIStudioOpen, setIsAIStudioOpen] = useState(false);
  
  // Trend Scout Sidebar State
  const [isTrendSidebarOpen, setIsTrendSidebarOpen] = useState(false);
  const [instaTopic, setInstaTopic] = useState('');
  const [instaResult, setInstaResult] = useState<{text: string, metrics: any, grounding: any} | null>(null);
  const [isTrendLoading, setIsTrendLoading] = useState(false);

  const [language, setLanguage] = useState<Language>('TR');
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const T = DICTIONARY[language];

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTip, setActiveTip] = useState<{title: Record<Language, string>, tip: Record<Language, string>} | null>(null);

  const [gender, setGender] = useState<Gender>('MEN');
  const [currentSeason, setCurrentSeason] = useState<Season>('SPRING');
  const SeasonIcon = SEASON_CONFIG[currentSeason].icon;

  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  
  const [isGamePanelOpen, setIsGamePanelOpen] = useState(false);
  const [notification, setNotification] = useState<{msg: string, type: 'xp' | 'level' | 'reward' | 'astro'} | null>(null);

  // Notification Center State
  const [notificationsList, setNotificationsList] = useState<AppNotification[]>(MOCK_NOTIFICATIONS);
  const [isNotifMenuOpen, setIsNotifMenuOpen] = useState(false);

  const [checkoutStep, setCheckoutStep] = useState(1);
  const [shippingMethod, setShippingMethod] = useState(SHIPPING_OPTIONS[0].id);

  // Floating Hero Badges
  const [activeBadgeIndex, setActiveBadgeIndex] = useState(0);
  const HERO_BADGES = ['#NewSeason', '#Trending', '#AIStylist', '#SmartFashion'];

  useEffect(() => {
      const interval = setInterval(() => {
          setActiveBadgeIndex((prev) => (prev + 1) % HERO_BADGES.length);
      }, 3000);
      return () => clearInterval(interval);
  }, []);

  useEffect(() => {
      let newLevel: UserLevel = 'BRONZE';
      if (userXP >= LEVEL_CONFIG.GOLD.minXP) newLevel = 'GOLD';
      else if (userXP >= LEVEL_CONFIG.SILVER.minXP) newLevel = 'SILVER';
      
      if (newLevel !== userLevel) {
          setUserLevel(newLevel);
          showNotification(`${T.levelUp} ${LEVEL_CONFIG[newLevel].label[language]}`, 'level');
      }
  }, [userXP, userLevel, language, T.levelUp]);

  useEffect(() => {
      if (userAvatar.includes('randomuser.me')) {
          setUserAvatar(gender === 'MEN' 
            ? "https://randomuser.me/api/portraits/men/32.jpg" 
            : "https://randomuser.me/api/portraits/women/44.jpg");
      }
  }, [gender]);

  useEffect(() => {
    const savedSign = localStorage.getItem('userZodiacSign');
    if (savedSign && isLoggedIn) {
        const timer = setTimeout(() => {
            showNotification(T.aiAstroNotify, 'astro');
        }, 5000);
        return () => clearTimeout(timer);
    }
  }, [isLoggedIn, T.aiAstroNotify]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setUserAvatar(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setSearchQuery(val);
      
      if (!val) {
          setActiveTip(null);
          return;
      }
      
      const lowerVal = val.toLowerCase();
      const matchedKey = Object.keys(FASHION_DICTIONARY_TIPS).find(key => lowerVal.includes(key));
      
      if (matchedKey) {
          setActiveTip(FASHION_DICTIONARY_TIPS[matchedKey]);
      } else {
          setActiveTip(null);
      }
  };

  // --- INSTAGRAM TREND HANDLER ---
  const handleInstaAnalysis = async () => {
      if (!instaTopic) return;
      setIsTrendLoading(true);
      setInstaResult(null);
      try {
          const genderSpecificTopic = `${gender === 'WOMEN' ? 'Kadın modası:' : 'Erkek modası:'} ${instaTopic}`;
          const result = await fetchInstagramTrends(genderSpecificTopic);
          setInstaResult({ 
              text: result.text || '', 
              metrics: result.metrics, 
              grounding: result.grounding 
          });
      } catch (e) {
          alert("Trend analizi yapılamadı.");
      } finally {
          setIsTrendLoading(false);
      }
  }

  const showNotification = (msg: string, type: 'xp' | 'level' | 'reward' | 'astro') => {
      // Show Toast
      setNotification({ msg, type });
      setTimeout(() => setNotification(null), 3000);

      // Add to Notification Center
      const newNotif: AppNotification = {
          id: Date.now().toString(),
          title: { TR: 'Sistem', EN: 'System', DE: 'System', FR: 'Système', ES: 'Sistema' }, 
          message: { TR: msg, EN: msg, DE: msg, FR: msg, ES: msg }, 
          type: type === 'level' || type === 'xp' || type === 'reward' ? 'GAME' : 'SYSTEM',
          date: 'Şimdi',
          read: false
      };
      setNotificationsList(prev => [newNotif, ...prev]);
  }

  const markAllNotificationsRead = () => {
      setNotificationsList(prev => prev.map(n => ({ ...n, read: true })));
  }

  const unreadCount = notificationsList.filter(n => !n.read).length;

  const handleTaskProgress = (actionType: 'FAVORITE' | 'ADD_TO_CART') => {
      if (!isLoggedIn) return;

      setDailyTasks(prev => prev.map(task => {
          if (task.actionType === actionType && !task.isCompleted) {
              const newCount = task.currentCount + 1;
              if (newCount >= task.targetCount) {
                  setUserXP(curr => curr + task.xpReward);
                  showNotification(`${T.xpEarned}: +${task.xpReward}`, 'xp');
                  showNotification(`${T.rewardUnlocked} ${task.rewardValue}${task.rewardType === 'DISCOUNT_PERCENT' ? '%' : ' TL'}`, 'reward');
                  return { ...task, currentCount: newCount, isCompleted: true };
              }
              return { ...task, currentCount: newCount };
          }
          return task;
      }));
  }

  const handleRewardEarned = (xp: number, message: string) => {
      if (!isLoggedIn) return;
      setUserXP(prev => prev + xp);
      showNotification(`${message} +${xp} XP`, 'xp');
  }

  const addToCart = (product: Product) => {
    if (product.stock === 0) return;

    setIsCartBouncing(true);
    setTimeout(() => setIsCartBouncing(false), 500);

    handleTaskProgress('ADD_TO_CART');

    const seasonalDiscount = 1 - DISCOUNT_RATE;
    const levelDiscount = LEVEL_CONFIG[userLevel].discount;
    
    const finalMultiplier = seasonalDiscount * (1 - levelDiscount);
    
    const discountedPrice = product.price * finalMultiplier;
    const productWithDiscount = { ...product, price: discountedPrice };

    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
            alert(language === 'TR' ? "Maksimum stok miktarına ulaştınız." : "Maximum stock reached.");
            return prev;
        }
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...productWithDiscount, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };
  
  const updateCartQuantity = (id: string, delta: number) => {
      setCart(prev => prev.map(item => {
          if (item.id === id) {
              const newQty = item.quantity + delta;
              if (newQty < 1) return item;
              if (newQty > item.stock) return item;
              return { ...item, quantity: newQty };
          }
          return item;
      }));
  };

  const toggleFavorite = (id: string) => {
    if (!favorites.includes(id)) {
        handleTaskProgress('FAVORITE');
    }
    setFavorites(prev => prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]);
  };

  const handleCategorySelect = (cat: CategoryType, sub?: string) => {
    setActiveCategory(cat);
    setActiveSubCategory(sub);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenderToggle = () => {
      const newGender = gender === 'MEN' ? 'WOMEN' : 'MEN';
      setGender(newGender);
      setActiveCategory('ALL');
      setActiveSubCategory(undefined);
  }

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const nameInput = form.elements.namedItem('fullname') as HTMLInputElement;
    if (nameInput.value) {
        setUserName(nameInput.value);
    }
    setIsLoggedIn(true);
    setIsRegisterOpen(false);
    alert("Kayıt başarıyla tamamlandı! Hoşgeldiniz.");
  };

  const handleLogin = (e: React.FormEvent) => {
      e.preventDefault();
      setIsLoggedIn(true);
      setIsLoginModalOpen(false);
      alert("Giriş başarılı!");
  }

  const handleReturnSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setIsReturnModalOpen(false);
      alert(T.returnSuccess);
  }

  const cycleSeason = () => {
      const seasons: Season[] = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];
      const nextIndex = (seasons.indexOf(currentSeason) + 1) % seasons.length;
      setCurrentSeason(seasons[nextIndex]);
  }

  const handleLanguageChange = (lang: Language) => {
      setLanguage(lang);
      setIsLangMenuOpen(false);
  }

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const selectedShipping = SHIPPING_OPTIONS.find(s => s.id === shippingMethod);
  const shippingCost = selectedShipping?.price || 0;
  const grandTotal = cartTotal + shippingCost;

  const genderFilteredProducts = PRODUCTS.filter(p => p.gender === gender);

  const filteredProducts = genderFilteredProducts.filter(p => {
    if (activeCategory === 'ALL') return true;
    if (activeCategory !== p.category) return false;
    if (activeSubCategory && p.subCategory !== activeSubCategory) return false;
    return true;
  });

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-500 ${gender === 'WOMEN' ? 'bg-gradient-to-br from-rose-50/50 to-white' : 'bg-gradient-to-br from-slate-50 to-white'}`}>
      
      {/* Custom Animations */}
      <style>{`
        @keyframes slideInFire {
          0% { transform: translateY(50px) scale(0.9); opacity: 0; filter: blur(10px); }
          100% { transform: translateY(0) scale(1); opacity: 1; filter: blur(0); }
        }
        .animate-fire-slide {
          animation: slideInFire 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes textShimmer {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .text-fire-gradient {
          background-size: 200% auto;
          animation: textShimmer 3s ease-in-out infinite alternate;
        }
      `}</style>

      {/* Top Banner */}
      <div className={`w-full py-2 text-center text-white font-bold text-sm uppercase tracking-wider relative overflow-hidden ${gender === 'WOMEN' ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-pink-500' : 'bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900'}`}>
        <div className="absolute inset-0 bg-white/10 animate-pulse"></div>
        <div className="flex items-center justify-center gap-2 relative z-10">
            <Percent size={16} className="text-yellow-300"/> 
            <span>{T.saleBanner} - {SEASON_CONFIG[currentSeason].label[language]} {T.saleSub}</span>
            <Tag size={16} className="text-yellow-300"/>
        </div>
      </div>

      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-slate-100/50 shadow-sm transition-all duration-300">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={() => setActiveCategory('ALL')}>
             <div className={`text-white p-2 rounded-lg font-bold text-xl tracking-tighter shadow-lg transition-transform group-hover:scale-110 ${gender === 'WOMEN' ? 'bg-rose-600' : 'bg-black'}`}>MB</div>
             <span className="font-bold text-xl tracking-tight hidden md:block bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">{gender === 'WOMEN' ? 'ModaLady' : 'ModaBey'}</span>
          </div>

          <div className="flex-1 max-w-md mx-4 hidden md:block relative group">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
              <input 
                  type="text" 
                  placeholder={T.searchPlaceholder} 
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="w-full bg-slate-100/50 rounded-full py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:bg-white transition-all border border-transparent focus:border-slate-200 shadow-inner" 
              />
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            
            <button 
                onClick={handleGenderToggle}
                className={`flex items-center gap-1 font-bold text-xs border p-1 rounded-md transition-all hover:shadow-md ${gender === 'WOMEN' ? 'text-rose-600 border-rose-200 bg-rose-50' : 'text-slate-800 border-slate-200'}`}
                title="Switch Gender"
            >
                {gender === 'MEN' ? T.genderMen : T.genderWomen}
                {gender === 'MEN' ? <ToggleLeft size={18} className="text-slate-400"/> : <ToggleRight size={18} className="text-rose-500"/>}
            </button>

            {dbConnected && (
                <div className="hidden lg:flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded border border-green-100">
                    <Database size={10}/> DB Linked
                </div>
            )}

            <button 
              onClick={() => setIsAIStudioOpen(true)}
              className={`flex items-center gap-1 text-white px-3 py-1.5 rounded-full text-sm font-medium hover:opacity-90 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 ${gender === 'WOMEN' ? 'bg-gradient-to-r from-rose-500 to-pink-500' : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'}`}
            >
              <Sparkles size={14} /> <span className="hidden sm:inline">AI Studio</span>
            </button>

            <button 
                className={`text-slate-600 hover:text-black relative transition-transform ${isCartBouncing ? 'animate-bounce' : ''} hover:scale-110`} 
                onClick={() => setIsCartOpen(true)}
            >
              <ShoppingBag size={24} />
              {cart.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-black text-white text-[10px] rounded-full flex items-center justify-center">{cart.reduce((a,b)=>a+b.quantity,0)}</span>}
            </button>
            
            <div className="h-6 w-px bg-slate-300 mx-1 hidden sm:block"></div>

            {isLoggedIn ? (
                <div className="flex items-center gap-3">
                    <div className="relative w-8 h-8 group cursor-pointer">
                        <img src={userAvatar} alt="Profile" className="w-full h-full rounded-full object-cover border border-slate-200 shadow-sm" />
                        <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Camera size={12} className="text-white" />
                        </div>
                        <input 
                            type="file" 
                            accept="image/*"
                            onChange={handleAvatarUpload}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            title="Profil fotoğrafını değiştir"
                        />
                    </div>
                    <button onClick={() => setIsLoggedIn(false)} className="text-slate-500 hover:text-red-600 transition-colors"><LogOut size={20} /></button>
                </div>
            ) : (
                <div className="flex items-center gap-2">
                    <button onClick={() => setIsLoginModalOpen(true)} className="text-white px-4 py-2 rounded-full text-sm font-bold hover:opacity-90 transition-colors flex items-center gap-1 shadow-md hover:shadow-lg bg-black">
                        <LogIn size={16} /> <span className="hidden sm:inline">{T.login}</span>
                    </button>
                </div>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-1 relative">
        <CategoryNav onCategorySelect={handleCategorySelect} activeCategory={activeCategory} language={language} gender={gender} />

        {activeCategory === 'ALL' && (
           <>
            {/* HERO SECTION */}
            <div className="relative h-[600px] md:h-[700px] bg-slate-900 overflow-hidden group">
              <div className="absolute inset-0 transition-transform duration-[10s] ease-in-out transform scale-100 group-hover:scale-110">
                   <img src={SEASON_CONFIG[currentSeason].images[gender]} className="w-full h-full object-cover opacity-80" alt="Hero" />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20"></div>
              </div>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-4 z-20">
                <div className={`mb-6 px-5 py-2 rounded-full bg-white/20 backdrop-blur-md text-sm font-bold uppercase tracking-widest flex items-center gap-2 animate-bounce border border-white/30`}>
                    <SeasonIcon size={16}/> {SEASON_CONFIG[currentSeason].label[language]} Season
                </div>
                <h1 className={`text-5xl md:text-8xl font-black mb-6 tracking-tighter drop-shadow-2xl animate-fire-slide text-transparent bg-clip-text ${gender === 'WOMEN' ? 'bg-gradient-to-r from-white via-rose-200 to-pink-400' : 'bg-gradient-to-r from-white via-blue-200 to-slate-400'} text-fire-gradient`}>
                    {T.heroTitle}
                </h1>
                <p className="text-xl md:text-2xl text-slate-100 mb-10 max-w-2xl font-light leading-relaxed animate-fade-in-up" style={{animationDelay: '0.2s'}}>
                    {T.heroSubtitle}
                </p>
                <button 
                  onClick={() => setIsAIStudioOpen(true)}
                  className="bg-white text-slate-900 px-10 py-5 rounded-full font-bold hover:bg-slate-100 transition-all transform hover:scale-105 shadow-[0_0_30px_rgba(255,255,255,0.3)] flex items-center gap-3 animate-fade-in-up"
                  style={{animationDelay: '0.4s'}}
                >
                  <Sparkles size={22} className="text-purple-600" />
                  {T.heroButton}
                </button>
              </div>
            </div>
            
            <WaveSeparator color="text-slate-50" className="-mt-1"/>
           </>
        )}

        {/* PRODUCT GRID */}
        <section className="py-12 container mx-auto px-4 min-h-[500px]">
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
               {filteredProducts.map((product) => (
                   <div key={product.id} className="group bg-white rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-300 border border-slate-100 overflow-hidden flex flex-col relative">
                       <div className="relative aspect-[3/4] overflow-hidden bg-slate-100">
                           <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                           <div className="absolute top-4 right-4 flex flex-col gap-2 translate-x-10 group-hover:translate-x-0 transition-transform duration-300 delay-75">
                               <button 
                                   onClick={(e) => { e.stopPropagation(); toggleFavorite(product.id); }}
                                   className={`p-2.5 rounded-full shadow-lg transition-colors ${favorites.includes(product.id) ? 'bg-red-500 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`}
                               >
                                   <Heart size={18} fill={favorites.includes(product.id) ? "currentColor" : "none"} />
                               </button>
                           </div>
                       </div>
                       
                       <div className="p-5 flex-1 flex flex-col">
                           <div className="flex justify-between items-start mb-2">
                               <div>
                                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">{product.category}</p>
                                   <h3 className="font-bold text-slate-800 line-clamp-1 group-hover:text-blue-600 transition-colors">{product.name}</h3>
                               </div>
                               <div className="flex items-center gap-1 text-xs font-bold text-slate-700 bg-slate-50 px-2 py-1 rounded">
                                   <Star size={12} className="text-yellow-400" fill="currentColor"/> {product.rating}
                               </div>
                           </div>
                           
                           <div className="mt-4 flex items-center justify-between">
                                <span className="text-lg font-bold text-slate-900">{product.price} ₺</span>
                                <button
                                    onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                                    className="p-3 bg-slate-900 text-white rounded-xl hover:bg-black transition-colors shadow-lg active:scale-90"
                                >
                                    <ShoppingBag size={18}/>
                                </button>
                           </div>
                       </div>
                   </div>
               ))}
           </div>
        </section>

        {/* Footer */}
        <footer className="bg-slate-900 text-white py-16 border-t border-slate-800">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                    <div>
                        <div className="text-2xl font-bold mb-6 tracking-tight flex items-center gap-2">
                            <div className={`p-2 rounded-lg ${gender === 'WOMEN' ? 'bg-rose-600' : 'bg-blue-600'}`}>MB</div>
                            {gender === 'WOMEN' ? 'ModaLady' : 'ModaBey'}
                        </div>
                        <p className="text-slate-400 text-sm leading-relaxed mb-6">
                            Yapay zeka destekli alışveriş deneyimi ve Supabase bulut veritabanı ile verileriniz her zaman güvende.
                        </p>
                    </div>
                    <div>
                        <h4 className="font-bold text-lg mb-6 flex items-center gap-2"><Database size={18}/> DB Status</h4>
                        <div className={`flex items-center gap-2 text-sm font-bold ${dbConnected ? 'text-green-500' : 'text-amber-500'}`}>
                            <div className={`w-3 h-3 rounded-full animate-pulse ${dbConnected ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                            {dbConnected ? 'Bağlantı Aktif (Supabase)' : 'Bağlantı Kuruluyor...'}
                        </div>
                        <p className="text-[10px] text-slate-500 mt-2">ID: xeouhytxhnsezgvybnmx</p>
                    </div>
                </div>
            </div>
        </footer>

        {/* --- MODALS --- */}

        {isAIStudioOpen && (
            <AIStudio 
                onClose={() => setIsAIStudioOpen(false)} 
                addToCart={addToCart}
                onRewardEarned={handleRewardEarned}
                language={language}
                gender={gender}
            />
        )}

        {/* Login Modal */}
        {isLoginModalOpen && (
             <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                 <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md relative overflow-hidden animate-fade-in-up">
                     <button onClick={() => setIsLoginModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-black"><X size={24}/></button>
                     <div className="text-center mb-8">
                         <div className="bg-slate-900 w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-white mb-4 shadow-xl rotate-3"><User size={32}/></div>
                         <h2 className="text-2xl font-bold text-slate-900">{T.loginTitle}</h2>
                         <p className="text-slate-500">{T.loginDesc}</p>
                     </div>
                     <form onSubmit={handleLogin} className="space-y-4">
                         <div className="space-y-1">
                             <label className="text-sm font-bold text-slate-700">{T.loginEmail}</label>
                             <input type="email" className="w-full border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-slate-900 outline-none" placeholder="example@mail.com" />
                         </div>
                         <div className="space-y-1">
                             <label className="text-sm font-bold text-slate-700">{T.loginPass}</label>
                             <input type="password" className="w-full border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-slate-900 outline-none" placeholder="••••••••" />
                         </div>
                         <button className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-black shadow-lg transform active:scale-95 transition-all">{T.loginButton}</button>
                     </form>
                 </div>
             </div>
        )}
      </main>
    </div>
  );
}