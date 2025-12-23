
import React, { useState, useEffect } from 'react';
import { ShoppingBag, Heart, User, Search, MapPin, Truck, ShieldCheck, Sparkles, CreditCard, Trash2, Star, CheckCircle, ArrowRight, Quote, ThumbsUp, UserPlus, LogIn, LogOut, X, Mail, Lock, Globe, Zap, Feather, Maximize2, Droplets, Calendar, History, ToggleLeft, ToggleRight, Tag, Percent, Ticket, Trophy, Gift, Target, Medal, Award, Flame, PersonStanding, Lightbulb, BookOpen, Camera, Moon, Instagram, Settings, Bell, Shield, Info, Calculator, Coins, RefreshCcw, Headphones, MessageCircle, Phone, HelpCircle, ChevronRight, Play, ZoomIn, Eye, Gem, Package, Plus, Minus, Loader2, TrendingUp, Clock, Users } from 'lucide-react';
import { PRODUCTS, SHIPPING_OPTIONS, TESTIMONIALS, STATS, BRAND_LOGOS, DICTIONARY, SEASON_CONFIG, PERSONALIZED_TRENDS, LANG_CONFIG, EVOLUTION_PRODUCTS, DISCOUNT_RATE, COUPON_TIERS, LEVEL_CONFIG, DAILY_TASKS_MOCK, FASHION_DICTIONARY_TIPS, LOOKBOOK_IMAGES, MOCK_NOTIFICATIONS } from './constants';
import { Product, CartItem, CategoryType, Language, Season, Gender, UserLevel, GamificationTask, AppNotification } from './types';
import CategoryNav from './components/CategoryNav';
import AIStudio from './components/AIStudio';
import { fetchInstagramTrends } from './services/geminiService';
import { save, load, STORAGE_KEYS } from './services/storageService';


// --- Wave Separator Component (New Visual) ---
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
          title: { TR: 'Sistem', EN: 'System', DE: 'System', FR: 'Système', ES: 'Sistema' }, // Generic title for generated notifs
          message: { TR: msg, EN: msg, DE: msg, FR: msg, ES: msg }, // Simple handling for now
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

      {/* Top Banner with Animation */}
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
            {activeTip && (
                <div className="absolute top-full mt-2 left-0 w-full bg-slate-800 text-white p-4 rounded-xl shadow-2xl z-50 animate-fade-in-down border border-slate-700">
                    <div className="flex items-start gap-3">
                        <div className="bg-yellow-500/20 p-2 rounded-lg">
                            <BookOpen size={20} className="text-yellow-400"/>
                        </div>
                        <div>
                            <div className="text-xs font-bold text-yellow-400 uppercase mb-1 flex items-center gap-1">
                                <Lightbulb size={12}/> Moda Sözlüğü
                            </div>
                            <h4 className="font-bold text-lg mb-1">{activeTip.title[language]}</h4>
                            <p className="text-sm text-slate-300 leading-relaxed">{activeTip.tip[language]}</p>
                        </div>
                    </div>
                    <div className="absolute -top-1.5 left-8 w-3 h-3 bg-slate-800 rotate-45 border-l border-t border-slate-700"></div>
                </div>
            )}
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

            <button 
                onClick={cycleSeason}
                className="flex items-center gap-1 text-slate-600 hover:text-black font-medium text-xs border p-1 rounded-md hover:bg-slate-50 transition-colors"
            >
                <SeasonIcon size={14} className="text-orange-500"/>
                <span className="hidden sm:inline">{SEASON_CONFIG[currentSeason].label[language]}</span>
            </button>

            <div className="relative">
                <button 
                    onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                    className="flex items-center gap-1 text-slate-600 hover:text-black font-bold text-xs border p-1 rounded-md hover:bg-slate-50 transition-colors"
                >
                    <span className="text-sm">{LANG_CONFIG[language].flag}</span> {language}
                </button>
                {isLangMenuOpen && (
                    <div className="absolute top-full right-0 mt-2 bg-white border border-slate-100 shadow-xl rounded-lg w-32 py-1 flex flex-col animate-fade-in-down z-50">
                        {(Object.keys(LANG_CONFIG) as Language[]).map(lang => (
                            <button 
                                key={lang}
                                onClick={() => handleLanguageChange(lang)}
                                className="px-4 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2"
                            >
                                <span>{LANG_CONFIG[lang].flag}</span> {LANG_CONFIG[lang].label}
                            </button>
                        ))}
                    </div>
                )}
            </div>
            
            {isLoggedIn && (
                <button 
                    onClick={() => setIsGamePanelOpen(!isGamePanelOpen)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-bold transition-all shadow-sm hover:shadow-md ${LEVEL_CONFIG[userLevel].color}`}
                >
                    {userLevel === 'GOLD' ? <Trophy size={14} /> : (userLevel === 'SILVER' ? <Medal size={14}/> : <Award size={14}/>)}
                    <span className="hidden sm:inline">{userXP} XP</span>
                </button>
            )}

            <button 
              onClick={() => setIsAIStudioOpen(true)}
              className={`flex items-center gap-1 text-white px-3 py-1.5 rounded-full text-sm font-medium hover:opacity-90 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 ${gender === 'WOMEN' ? 'bg-gradient-to-r from-rose-500 to-pink-500' : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500'}`}
            >
              <Sparkles size={14} /> <span className="hidden sm:inline">AI Studio</span>
            </button>
            
            {/* INSTAGRAM TREND SCOUT BUTTON (MOVED HERE) */}
            <button 
                onClick={() => setIsTrendSidebarOpen(true)}
                className={`text-slate-600 hover:text-black relative transition-transform hover:scale-110 p-1`}
                title={T.aiInstaTitle}
            >
                <Instagram size={24} className={gender === 'WOMEN' ? 'text-pink-600' : 'text-blue-600'}/>
            </button>

            {/* NOTIFICATION BELL */}
            <div className="relative">
                <button 
                    onClick={() => setIsNotifMenuOpen(!isNotifMenuOpen)} 
                    className="text-slate-600 hover:text-black relative transition-transform hover:scale-110 p-1"
                >
                    <Bell size={24} />
                    {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">{unreadCount}</span>}
                </button>
                {isNotifMenuOpen && (
                    <div className="absolute top-full right-0 mt-3 w-80 bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-fade-in-down">
                        <div className="p-4 bg-slate-50 border-b flex justify-between items-center">
                            <h4 className="font-bold text-slate-800">{T.notificationsTitle}</h4>
                            <button onClick={markAllNotificationsRead} className="text-xs text-blue-600 font-bold hover:underline">{T.markRead}</button>
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                            {notificationsList.length === 0 ? (
                                <div className="p-8 text-center text-slate-400">
                                    <Bell size={32} className="mx-auto mb-2 opacity-50"/>
                                    <p className="text-sm">{T.noNotifications}</p>
                                </div>
                            ) : (
                                notificationsList.map(notif => (
                                    <div key={notif.id} className={`p-4 border-b hover:bg-slate-50 transition-colors flex gap-3 ${!notif.read ? 'bg-blue-50/50' : ''}`}>
                                        <div className={`p-2 rounded-full h-fit shrink-0 ${notif.type === 'GAME' ? 'bg-yellow-100 text-yellow-600' : (notif.type === 'ORDER' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600')}`}>
                                            {notif.type === 'GAME' ? <Trophy size={16}/> : (notif.type === 'ORDER' ? <Package size={16}/> : <Tag size={16}/>)}
                                        </div>
                                        <div>
                                            <div className="flex justify-between items-start mb-1">
                                                <h5 className={`text-sm ${!notif.read ? 'font-bold text-slate-800' : 'font-medium text-slate-600'}`}>{notif.title[language]}</h5>
                                                <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">{notif.date}</span>
                                            </div>
                                            <p className="text-xs text-slate-500 leading-snug">{notif.message[language]}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>

            <button className="text-slate-600 hover:text-black relative transition-transform hover:scale-110">
              <Heart size={24} />
              {favorites.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center animate-bounce">{favorites.length}</span>}
            </button>
            
            <button 
                className={`text-slate-600 hover:text-black relative transition-transform ${isCartBouncing ? 'animate-bounce' : ''} hover:scale-110`} 
                onClick={() => setIsCartOpen(true)}
            >
              <ShoppingBag size={24} />
              {cart.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-black text-white text-[10px] rounded-full flex items-center justify-center">{cart.reduce((a,b)=>a+b.quantity,0)}</span>}
            </button>
            
            <div className="h-6 w-px bg-slate-300 mx-1 hidden sm:block"></div>

            {/* SETTINGS BUTTON */}
            <button onClick={() => setIsSettingsOpen(true)} className="text-slate-600 hover:text-black p-1 transition-transform hover:rotate-90 duration-500">
                <Settings size={22} />
            </button>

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
                    <span className="text-xs font-bold text-slate-700 hidden lg:block">{userName}</span>
                    <button onClick={() => setIsLoggedIn(false)} className="text-slate-500 hover:text-red-600 transition-colors"><LogOut size={20} /></button>
                </div>
            ) : (
                <div className="flex items-center gap-2">
                    <button onClick={() => setIsLoginModalOpen(true)} className="text-slate-600 font-medium text-sm hover:text-black hidden sm:block">{T.login}</button>
                    <button onClick={() => setIsRegisterOpen(true)} className={`text-white px-4 py-2 rounded-full text-sm font-bold hover:opacity-90 transition-colors flex items-center gap-1 shadow-md hover:shadow-lg ${gender === 'WOMEN' ? 'bg-rose-600' : 'bg-black'}`}>
                        <UserPlus size={16} /> <span className="hidden sm:inline">{T.signup}</span>
                    </button>
                </div>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-1 relative">
        <CategoryNav onCategorySelect={handleCategorySelect} activeCategory={activeCategory} language={language} gender={gender} />

        {notification && (
            <div className="fixed top-24 right-4 z-50 animate-slide-in-right">
                <div className={`px-6 py-3 rounded-lg shadow-xl font-bold text-white flex items-center gap-2 border border-white/20 backdrop-blur-sm ${notification.type === 'reward' ? 'bg-purple-600/90' : (notification.type === 'level' ? 'bg-yellow-500/90' : (notification.type === 'astro' ? 'bg-indigo-600/90' : 'bg-green-500/90'))}`}>
                    {notification.type === 'reward' && <Gift size={20}/>}
                    {notification.type === 'level' && <Trophy size={20}/>}
                    {notification.type === 'xp' && <Zap size={20}/>}
                    {notification.type === 'astro' && <Moon size={20} className="text-yellow-300"/>}
                    {notification.msg}
                </div>
            </div>
        )}

        {isGamePanelOpen && isLoggedIn && (
            <div className="fixed top-24 right-4 z-40 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-fade-in-down">
                <div className={`${LEVEL_CONFIG[userLevel].color} p-4 flex justify-between items-center`}>
                    <div>
                        <div className="text-xs opacity-70 uppercase font-bold">{T.gameTitle}</div>
                        <div className="font-bold text-lg flex items-center gap-1">
                             {userLevel === 'GOLD' ? <Trophy size={18}/> : (userLevel === 'SILVER' ? <Medal size={18}/> : <Award size={18}/>)}
                             {LEVEL_CONFIG[userLevel].label[language]}
                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-black">{userXP}</div>
                        <div className="text-xs font-bold">XP Points</div>
                    </div>
                </div>
                
                {userLevel !== 'GOLD' && (
                     <div className="bg-slate-50 p-2 border-b text-xs text-slate-500 text-center">
                         Next: {LEVEL_CONFIG.SILVER.minXP > userXP ? LEVEL_CONFIG.SILVER.label[language] : LEVEL_CONFIG.GOLD.label[language]} 
                         <span className="ml-1 font-bold">({LEVEL_CONFIG.SILVER.minXP > userXP ? LEVEL_CONFIG.SILVER.minXP - userXP : LEVEL_CONFIG.GOLD.minXP - userXP} XP left)</span>
                     </div>
                )}

                <div className="p-4 bg-white">
                    <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2"><Target size={16}/> {T.tasksToday}</h4>
                    <div className="space-y-3">
                        {dailyTasks.map(task => (
                            <div key={task.id} className={`border rounded-lg p-3 transition-colors ${task.isCompleted ? 'bg-green-50 border-green-200' : 'bg-white border-slate-100'}`}>
                                <div className="flex justify-between items-start mb-1">
                                    <span className="text-sm font-medium text-slate-700">{task.description[language]}</span>
                                    {task.isCompleted ? <CheckCircle size={16} className="text-green-500"/> : <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-500">{task.currentCount}/{task.targetCount}</span>}
                                </div>
                                <div className="flex justify-between items-center mt-2">
                                     <div className="text-xs font-bold text-orange-500 flex items-center gap-1"><Zap size={12}/> +{task.xpReward} XP</div>
                                     <div className="text-xs font-bold text-purple-600 flex items-center gap-1"><Gift size={12}/> {task.rewardValue}{task.rewardType === 'DISCOUNT_PERCENT' ? '%' : '₺'}</div>
                                </div>
                                <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                                    <div className={`h-full ${task.isCompleted ? 'bg-green-500' : 'bg-blue-500'}`} style={{width: `${(task.currentCount / task.targetCount) * 100}%`}}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}

        {activeCategory === 'ALL' && (
           <>
            {/* HERO SECTION - ANIMATED */}
            <div className="relative h-[600px] md:h-[700px] bg-slate-900 overflow-hidden group">
               {/* Background Image with Slow Zoom Effect */}
              <div className="absolute inset-0 transition-transform duration-[10s] ease-in-out transform scale-100 group-hover:scale-110">
                   <img src={SEASON_CONFIG[currentSeason].images[gender]} className="w-full h-full object-cover opacity-80" alt="Hero" />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20"></div>
              </div>

              {/* Floating Badges */}
              <div className="absolute top-20 left-10 hidden md:block animate-float">
                  <div className="bg-white/20 backdrop-blur-md text-white px-4 py-2 rounded-full border border-white/30 font-bold text-sm">
                      {HERO_BADGES[activeBadgeIndex]}
                  </div>
              </div>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-4 z-20">
                <div className={`mb-6 px-5 py-2 rounded-full bg-white/20 backdrop-blur-md text-sm font-bold uppercase tracking-widest flex items-center gap-2 animate-bounce border border-white/30`}>
                    <SeasonIcon size={16}/> {SEASON_CONFIG[currentSeason].label[language]} Season
                </div>
                {/* ANIMATED H1 */}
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

            {/* BRAND SECTION */}
            <section className="py-12 bg-slate-50">
                <div className="container mx-auto px-4">
                    <h3 className="text-sm font-bold text-center mb-8 text-slate-400 uppercase tracking-[0.3em]">{T.brands}</h3>
                    <div className="flex justify-center items-center gap-16 flex-wrap opacity-60 grayscale hover:grayscale-0 transition-all duration-700">
                        {BRAND_LOGOS.map((logo, i) => (
                            <img key={i} src={logo} className="h-8 md:h-12 object-contain hover:scale-110 transition-transform" alt="Brand" />
                        ))}
                    </div>
                </div>
            </section>
            
            {/* LOOKBOOK SECTION (NEW VISUAL) */}
            <section className="py-20 bg-white">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <span className="text-purple-600 font-bold tracking-widest uppercase text-xs mb-2 block">#Inspo</span>
                        <h3 className="text-3xl font-black text-slate-900">{T.lookbookTitle}</h3>
                        <p className="text-slate-500 mt-2">{T.lookbookSubtitle}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[200px]">
                        {LOOKBOOK_IMAGES[gender].map((img, idx) => (
                            <div key={idx} className={`relative rounded-2xl overflow-hidden group ${idx === 0 || idx === 3 ? 'md:col-span-2 md:row-span-2' : ''}`}>
                                <img src={img} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt="Lookbook"/>
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <div className="bg-white/20 backdrop-blur p-3 rounded-full text-white border border-white/50">
                                        <Instagram size={24}/>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

             {/* Service Features Section (Glassmorphism) */}
             <section className="py-16 bg-white">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { icon: RefreshCcw, title: T.featEasyReturn, desc: T.featEasyReturnDesc, color: 'text-blue-600', bg: 'bg-blue-50' },
                            { icon: Headphones, title: T.featSupport, desc: T.featSupportDesc, color: 'text-purple-600', bg: 'bg-purple-50' },
                            { icon: ShieldCheck, title: T.featSecure, desc: T.featSecureDesc, color: 'text-green-600', bg: 'bg-green-50' }
                        ].map((feat, idx) => (
                            <div key={idx} className="flex flex-col items-center text-center p-8 border border-slate-100 rounded-2xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 bg-white group">
                                 <div className={`${feat.bg} p-5 rounded-full mb-6 ${feat.color} group-hover:scale-110 transition-transform`}>
                                     <feat.icon size={36}/>
                                 </div>
                                 <h4 className="font-bold text-xl mb-2 text-slate-800">{feat.title}</h4>
                                 <p className="text-slate-500 text-sm leading-relaxed">{feat.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
           </>
        )}

        {/* PRODUCT GRID - Enhanced Cards */}
        <section className="py-12 container mx-auto px-4 min-h-[500px]">
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
               {filteredProducts.map((product) => (
                   <div key={product.id} className="group bg-white rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-300 border border-slate-100 overflow-hidden flex flex-col relative">
                       <div className="relative aspect-[3/4] overflow-hidden bg-slate-100">
                           <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                           
                           {/* Quick Look Overlay */}
                           <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                               <button 
                                   onClick={(e) => { e.stopPropagation(); /* Logic for Quick View Modal */ }}
                                   className="bg-white text-slate-900 px-6 py-2 rounded-full font-bold text-sm transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 flex items-center gap-2 shadow-lg"
                               >
                                   <Eye size={16}/> {T.quickLook}
                               </button>
                           </div>

                           <div className="absolute top-4 right-4 flex flex-col gap-2 translate-x-10 group-hover:translate-x-0 transition-transform duration-300 delay-75">
                               <button 
                                   onClick={(e) => { e.stopPropagation(); toggleFavorite(product.id); }}
                                   className={`p-2.5 rounded-full shadow-lg transition-colors ${favorites.includes(product.id) ? 'bg-red-500 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}`}
                               >
                                   <Heart size={18} fill={favorites.includes(product.id) ? "currentColor" : "none"} />
                               </button>
                           </div>
                           
                           {product.stock < 5 && product.stock > 0 && (
                               <div className="absolute bottom-4 left-4 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded shadow-md animate-pulse">
                                   {T.stockLast}
                               </div>
                           )}
                           {product.stock === 0 && (
                               <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center z-10">
                                   <span className="bg-black text-white px-4 py-2 rounded-lg font-bold uppercase tracking-wider shadow-xl rotate-[-10deg]">{T.stockOut}</span>
                               </div>
                           )}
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
                            Yapay zeka destekli alışveriş deneyimi ile stilinizi keşfedin. Kişiselleştirilmiş öneriler ve sanal deneme kabini ile modanın geleceği.
                        </p>
                        <div className="flex gap-4">
                            {[Instagram, Globe, Mail].map((Icon, i) => (
                                <a key={i} href="#" className="bg-slate-800 p-2 rounded-lg hover:bg-slate-700 hover:text-white text-slate-400 transition-colors"><Icon size={20}/></a>
                            ))}
                        </div>
                    </div>
                    
                    <div>
                        <h4 className="font-bold text-lg mb-6 flex items-center gap-2"><Info size={18}/> {T.footerAbout}</h4>
                        <ul className="space-y-3 text-slate-400 text-sm">
                            <li><a href="#" className="hover:text-white transition-colors">{T.footerCareer}</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">{T.footerStores}</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                        </ul>
                    </div>
                    
                    <div>
                        <h4 className="font-bold text-lg mb-6 flex items-center gap-2"><HelpCircle size={18}/> {T.footerHelp}</h4>
                        <ul className="space-y-3 text-slate-400 text-sm">
                            <li><a href="#" className="hover:text-white transition-colors">{T.footerFAQ}</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">{T.footerShipping}</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">{T.footerReturns}</a></li>
                        </ul>
                    </div>

                    <div>
                         <h4 className="font-bold text-lg mb-6 flex items-center gap-2"><Lock size={18}/> {T.footerPayment}</h4>
                         <div className="flex gap-2 flex-wrap">
                             {['Visa', 'MasterCard', 'Amex', 'Troy'].map(card => (
                                 <div key={card} className="bg-slate-800 px-3 py-1 rounded text-xs text-slate-300 font-bold border border-slate-700">{card}</div>
                             ))}
                         </div>
                         <div className="mt-6 p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                             <p className="text-xs text-slate-400 text-center flex items-center justify-center gap-2">
                                 <ShieldCheck size={14} className="text-green-500"/>
                                 256-Bit SSL Secured
                             </p>
                         </div>
                    </div>
                </div>
                <div className="border-t border-slate-800 mt-12 pt-8 text-center text-slate-500 text-sm flex justify-between items-center">
                    <p>&copy; 2024 ModaBey AI Store. All rights reserved.</p>
                    <p className="hidden md:block">Designed with ❤️ & AI</p>
                </div>
            </div>
        </footer>

        {/* --- MODALS --- */}

        {/* AI Studio Modal - The Fix! */}
        {isAIStudioOpen && (
            <AIStudio 
                onClose={() => setIsAIStudioOpen(false)} 
                addToCart={addToCart}
                onRewardEarned={handleRewardEarned}
                language={language}
                gender={gender}
            />
        )}

        {/* Trend Scout Sidebar (NEW) */}
        {isTrendSidebarOpen && (
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end">
                <div className={`bg-white w-full max-w-md h-full shadow-2xl animate-slide-in-right flex flex-col`}>
                    <div className={`p-6 border-b flex justify-between items-center ${gender === 'WOMEN' ? 'bg-rose-50' : 'bg-slate-50'}`}>
                        <h2 className={`text-xl font-bold flex items-center gap-2 ${gender === 'WOMEN' ? 'text-rose-700' : 'text-slate-800'}`}>
                            <Instagram className={gender === 'WOMEN' ? 'text-rose-600' : 'text-blue-600'}/> {T.aiInstaTitle}
                        </h2>
                        <button onClick={() => setIsTrendSidebarOpen(false)} className="p-2 hover:bg-slate-200 rounded-full"><X size={20}/></button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        <div className={`p-4 rounded-xl border shadow-sm ${gender === 'WOMEN' ? 'bg-rose-50 border-rose-100' : 'bg-slate-50 border-slate-100'}`}>
                            <p className="text-sm text-slate-600 mb-4">{T.aiInstaDesc}</p>
                            <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide">{T.aiInstaLabel}</label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <span className="absolute left-3 top-3 text-slate-400">#</span>
                                    <input 
                                        type="text" 
                                        value={instaTopic}
                                        onChange={(e) => setInstaTopic(e.target.value)}
                                        placeholder="sokakstili, yazmodası..." 
                                        className="w-full pl-7 pr-3 py-3 rounded-lg bg-white border focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
                                        onKeyDown={(e) => e.key === 'Enter' && handleInstaAnalysis()}
                                    />
                                </div>
                                <button 
                                    onClick={handleInstaAnalysis} 
                                    disabled={isTrendLoading || !instaTopic}
                                    className={`text-white px-4 py-3 rounded-lg font-bold shadow-lg disabled:opacity-50 flex items-center gap-2 ${gender === 'WOMEN' ? 'bg-gradient-to-r from-rose-500 to-pink-600' : 'bg-gradient-to-r from-blue-600 to-indigo-600'}`}
                                >
                                    {isTrendLoading ? <Loader2 className="animate-spin"/> : <Search size={18} />}
                                </button>
                            </div>
                        </div>

                        {instaResult && (
                             <div className="space-y-6 animate-fade-in-up">
                                 {instaResult.metrics && (
                                     <div className="grid grid-cols-2 gap-4">
                                         <div className="bg-white p-3 rounded-xl shadow-sm border border-orange-100 flex flex-col items-center justify-center text-center">
                                             <Flame className="text-orange-500 mb-1" size={20}/>
                                             <div className="text-xl font-bold text-slate-800">%{instaResult.metrics.trendStrength}</div>
                                             <div className="text-[9px] uppercase font-bold text-slate-400">{T.trendStrength}</div>
                                         </div>
                                         <div className="bg-white p-3 rounded-xl shadow-sm border border-green-100 flex flex-col items-center justify-center text-center">
                                             <TrendingUp className="text-green-500 mb-1" size={20}/>
                                             <div className="text-lg font-bold text-green-600">{instaResult.metrics.growthRate}</div>
                                             <div className="text-[9px] uppercase font-bold text-slate-400">{T.trendGrowth}</div>
                                         </div>
                                         <div className="bg-white p-3 rounded-xl shadow-sm border border-blue-100 flex flex-col items-center justify-center text-center">
                                             <Users className="text-blue-500 mb-1" size={20}/>
                                             <div className="text-xs font-bold text-slate-800">{instaResult.metrics.audience}</div>
                                             <div className="text-[9px] uppercase font-bold text-slate-400">{T.trendAudience}</div>
                                         </div>
                                         <div className="bg-white p-3 rounded-xl shadow-sm border border-purple-100 flex flex-col items-center justify-center text-center">
                                             <Clock className="text-purple-500 mb-1" size={20}/>
                                             <div className="text-xs font-bold text-slate-800">{instaResult.metrics.duration}</div>
                                             <div className="text-[9px] uppercase font-bold text-slate-400">{T.trendDuration}</div>
                                         </div>
                                     </div>
                                 )}

                                 <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                                     <h4 className="font-bold text-sm text-slate-900 mb-3 flex items-center gap-2">
                                         <Instagram size={16} className={gender === 'WOMEN' ? 'text-pink-600' : 'text-blue-600'}/> Analysis: #{instaTopic}
                                     </h4>
                                     <div className="prose prose-sm text-slate-600 whitespace-pre-wrap leading-relaxed text-xs">
                                         {instaResult.text}
                                     </div>
                                 </div>
                             </div>
                         )}
                         
                         {!instaResult && !isTrendLoading && (
                             <div className="flex flex-col items-center justify-center h-48 text-slate-400 opacity-60">
                                 <Instagram size={48} className="mb-2"/>
                                 <p className="text-center text-sm px-8">Sosyal medyadaki en son trendleri analiz etmek için bir konu girin.</p>
                             </div>
                         )}
                    </div>
                </div>
            </div>
        )}

        {/* Cart Sidebar */}
        {isCartOpen && (
            <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end">
                <div className="bg-white w-full max-w-md h-full shadow-2xl animate-slide-in-right flex flex-col">
                    <div className="p-6 border-b flex justify-between items-center bg-slate-50">
                        <h2 className="text-xl font-bold flex items-center gap-2"><ShoppingBag className="text-blue-600"/> {T.cartTitle} ({cart.reduce((a,b)=>a+b.quantity,0)})</h2>
                        <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-slate-200 rounded-full"><X size={20}/></button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                                <ShoppingBag size={64} className="mb-4"/>
                                <p>{T.cartEmpty}</p>
                            </div>
                        ) : (
                            cart.map(item => (
                                <div key={item.id} className="flex gap-4 p-4 bg-white border border-slate-100 rounded-xl shadow-sm">
                                    <img src={item.image} className="w-20 h-24 object-cover rounded-lg bg-slate-100" alt={item.name}/>
                                    <div className="flex-1 flex flex-col justify-between">
                                        <div>
                                            <h4 className="font-bold text-slate-800 line-clamp-1">{item.name}</h4>
                                            <p className="text-xs text-slate-500 mb-2">{item.category}</p>
                                        </div>
                                        <div className="flex justify-between items-end">
                                            <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1">
                                                <button onClick={() => updateCartQuantity(item.id, -1)} className="p-1 hover:bg-white rounded shadow-sm"><Minus size={14}/></button>
                                                <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                                                <button onClick={() => updateCartQuantity(item.id, 1)} className="p-1 hover:bg-white rounded shadow-sm"><Plus size={14}/></button>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-bold text-slate-900">{(item.price * item.quantity).toFixed(2)} ₺</div>
                                                <button onClick={() => removeFromCart(item.id)} className="text-red-500 text-xs hover:underline flex items-center justify-end gap-1 mt-1"><Trash2 size={10}/> Sil</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {cart.length > 0 && (
                        <div className="p-6 bg-slate-50 border-t">
                            <div className="space-y-2 mb-4 text-sm text-slate-600">
                                <div className="flex justify-between"><span>{T.cartSubtotal}</span> <span>{cartTotal.toFixed(2)} ₺</span></div>
                                <div className="flex justify-between"><span>{T.cartShipping}</span> <span>{shippingCost === 0 ? 'Ücretsiz' : `${shippingCost} ₺`}</span></div>
                                {userLevel !== 'BRONZE' && (
                                    <div className="flex justify-between text-green-600 font-bold">
                                        <span>{LEVEL_CONFIG[userLevel].label[language]} İndirimi</span>
                                        <span>-%{LEVEL_CONFIG[userLevel].discount * 100}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-black text-lg text-slate-900 border-t pt-2 mt-2">
                                    <span>{T.cartTotal}</span>
                                    <span>{grandTotal.toFixed(2)} ₺</span>
                                </div>
                            </div>
                            <button className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-black transition-colors shadow-lg flex justify-center items-center gap-2">
                                <CreditCard size={18}/> {T.btnConfirmCart}
                            </button>
                        </div>
                    )}
                </div>
            </div>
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
        
        {/* Register Modal */}
        {isRegisterOpen && (
             <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                 <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md relative overflow-hidden animate-fade-in-up">
                     <button onClick={() => setIsRegisterOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-black"><X size={24}/></button>
                     <div className="text-center mb-6">
                         <h2 className="text-2xl font-bold text-slate-900">{T.modalJoinTitle}</h2>
                         <p className="text-slate-500">{T.modalJoinDesc}</p>
                     </div>
                     <form onSubmit={handleRegister} className="space-y-4">
                         <input name="fullname" type="text" className="w-full border p-3 rounded-lg" placeholder={T.modalName} required/>
                         <input type="email" className="w-full border p-3 rounded-lg" placeholder={T.modalEmail} required/>
                         <input type="password" className="w-full border p-3 rounded-lg" placeholder={T.modalPass} required/>
                         <button className="w-full bg-gradient-to-r from-slate-900 to-slate-800 text-white py-3 rounded-xl font-bold shadow-lg">{T.modalButton}</button>
                     </form>
                 </div>
             </div>
        )}

        {/* Settings Modal */}
        {isSettingsOpen && (
             <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                 <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm relative">
                     <div className="flex justify-between items-center mb-6">
                         <h3 className="font-bold text-lg">{T.settingsTitle}</h3>
                         <button onClick={() => setIsSettingsOpen(false)}><X/></button>
                     </div>
                     <div className="space-y-4">
                         <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                             <span className="text-sm font-medium">{T.settingsNotifications}</span>
                             <div className="w-10 h-5 bg-green-500 rounded-full relative cursor-pointer"><div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div></div>
                         </div>
                         <div className="p-3 bg-slate-50 rounded-lg">
                             <span className="text-sm font-medium block mb-2">{T.settingsLang}</span>
                             <div className="flex gap-2">
                                 {Object.keys(LANG_CONFIG).map((l) => (
                                     <button key={l} onClick={() => setLanguage(l as Language)} className={`px-2 py-1 text-xs rounded border ${language === l ? 'bg-slate-900 text-white' : 'bg-white'}`}>
                                         {l}
                                     </button>
                                 ))}
                             </div>
                         </div>

                         {/* CUSTOMER SERVICE SECTION (NEW) */}
                         <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 mt-4">
                             <h4 className={`text-sm font-bold mb-3 flex items-center gap-2 ${gender === 'WOMEN' ? 'text-rose-600' : 'text-slate-700'}`}>
                                 <Headphones size={16}/> {T.supportTitle}
                             </h4>
                             <div className="space-y-3 text-sm">
                                 <div className="flex items-center gap-3 text-slate-600">
                                     <div className="bg-white p-2 rounded-full border shadow-sm"><Phone size={14}/></div>
                                     <span className="font-medium">{T.supportPhone}</span>
                                 </div>
                                 <div className="flex items-center gap-3 text-slate-600">
                                     <div className="bg-white p-2 rounded-full border shadow-sm"><Mail size={14}/></div>
                                     <a href={`mailto:${T.supportEmail}`} className="hover:text-blue-600 font-medium">{T.supportEmail}</a>
                                 </div>
                                 <button
                                     onClick={() => {
                                         setIsSettingsOpen(false);
                                         setIsAIStudioOpen(true);
                                     }}
                                     className={`w-full text-white py-2 rounded-lg text-xs font-bold mt-2 flex items-center justify-center gap-2 transition-transform hover:scale-105 ${gender === 'WOMEN' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-slate-800 hover:bg-slate-900'}`}
                                 >
                                     <MessageCircle size={14}/> {T.supportAI}
                                 </button>
                             </div>
                         </div>

                     </div>
                 </div>
             </div>
        )}

        {/* Return Modal */}
        {isReturnModalOpen && (
             <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                 <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md">
                     <div className="flex justify-between items-center mb-6">
                         <h3 className="font-bold text-lg flex items-center gap-2"><RefreshCcw/> {T.returnTitle}</h3>
                         <button onClick={() => setIsReturnModalOpen(false)}><X/></button>
                     </div>
                     <form onSubmit={handleReturnSubmit} className="space-y-4">
                         <input type="text" placeholder={T.returnOrderID} className="w-full border p-3 rounded-lg text-sm" required/>
                         <select className="w-full border p-3 rounded-lg text-sm">
                             <option>{T.returnReason1}</option>
                             <option>{T.returnReason2}</option>
                             <option>{T.returnReason3}</option>
                             <option>{T.returnReason4}</option>
                         </select>
                         <textarea placeholder={T.returnDetails} className="w-full border p-3 rounded-lg text-sm h-20 resize-none"></textarea>
                         <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded">{T.returnPolicy}</p>
                         <button className="w-full bg-orange-600 text-white py-3 rounded-lg font-bold">{T.returnSubmit}</button>
                     </form>
                 </div>
             </div>
        )}

      </main>
    </div>
  );
}
