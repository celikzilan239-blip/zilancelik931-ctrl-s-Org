
import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, Image as ImageIcon, Video, Sparkles, MapPin, Search, Loader2, Camera, X, Shirt, ShoppingBag, Scissors, Instagram, Building2, Moon, Sun, Monitor, ShoppingCart, Clock, BarChart2, Bell, Bookmark, Check, TrendingUp, Trash2, AlertCircle, Watch, Anchor, Square, Calendar, Wine, Briefcase, PartyPopper, Feather, Maximize2, Droplets, History, Archive, User, Coins, Layers, Flame, Users, DoorOpen, Plus, Palette, Star, Headphones, Package, RefreshCcw, MessageCircle } from 'lucide-react';
import { generateFashionAdvice, generateClothingDesign, editClothingImage, generateRunwayVideo, checkApiKey, ai, createPcmBlob, generateOutfitCombination, fetchInstagramTrends, findSimilarProductsFromImage, optimizeBudgetOutfit, analyzeWardrobeItem, generateMakeupAdvice, LIVE_VIDEO_TOOL, generateAstroStyle } from '../services/geminiService';
import { Modality, LiveServerMessage } from '@google/genai';
import { VIRTUAL_MODELS, PRODUCTS, DICTIONARY, OUTFIT_TEMPLATES, EVENT_TEMPLATES, STYLE_ARCHIVE_MOCK, MOCK_WARDROBE, ZODIAC_SIGNS, MOCK_ORDERS } from '../constants';
import { Product, Language, Gender, WardrobeItem, ZodiacSign } from '../types';
import { save, load, STORAGE_KEYS } from '../services/storageService';

interface Props {
  onClose: () => void;
  addToCart?: (product: Product) => void;
  onRewardEarned?: (xp: number, message: string) => void;
  language: Language;
  gender: Gender;
}

const AIStudio: React.FC<Props> = ({ onClose, addToCart, onRewardEarned, language, gender }) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'design' | 'live' | 'video' | 'archive' | 'wardrobe' | 'makeup' | 'astro'>('chat');
  const [isLoading, setIsLoading] = useState(false);
  
  const T = DICTIONARY[language];

  // Chat State
  const [messages, setMessages] = useState<{role: 'user'|'model', text: string, grounding?: any}[]>([]);
  const [inputText, setInputText] = useState('');
  
  // Design State
  const [designPrompt, setDesignPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [designMode, setDesignMode] = useState<'combine' | 'create' | 'edit'>('combine');
  const [uploadForEdit, setUploadForEdit] = useState<string | null>(null);
  // Safe initialization of selectedModel
  const [selectedModel, setSelectedModel] = useState(VIRTUAL_MODELS[gender]?.[0] || { id: 'def', name: 'Default', description: 'Model' });
  const [selectedAccessories, setSelectedAccessories] = useState<string[]>([]);
  
  // Budget & Capsule State
  const [maxBudget, setMaxBudget] = useState<string>('');
  const [isCapsuleMode, setIsCapsuleMode] = useState(false);
  
  // Wardrobe State - PERSISTENT
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>(() => load(STORAGE_KEYS.WARDROBE, MOCK_WARDROBE));
  const [isAnalyzingWardrobe, setIsAnalyzingWardrobe] = useState(false);
  const [selectedWardrobeItem, setSelectedWardrobeItem] = useState<WardrobeItem | null>(null);

  // Persistence Effect
  useEffect(() => {
      save(STORAGE_KEYS.WARDROBE, wardrobe);
  }, [wardrobe]);

  // Update selected model if gender changes
  useEffect(() => {
    if (VIRTUAL_MODELS[gender] && VIRTUAL_MODELS[gender].length > 0) {
        setSelectedModel(VIRTUAL_MODELS[gender][0]);
    }
  }, [gender]);

  // Video State
  const [videoPromptImg, setVideoPromptImg] = useState<string | null>(null);
  const [generatedVideo, setGeneratedVideo] = useState<string | null>(null);
  const [videoEnv, setVideoEnv] = useState('Minimalist White Studio');

  const VIDEO_ENVIRONMENTS = [
      { id: 'Minimalist White Studio', label: 'Minimalist Stüdyo', icon: Monitor },
      { id: 'Busy Urban Street', label: 'Şehir Sokağı', icon: Building2 },
      { id: 'Luxury Evening Gala', label: 'Gece Daveti', icon: Moon },
      { id: 'Golden Hour Beach', label: 'Gün Batımı', icon: Sun },
  ];

  // Makeup Stylist State
  const [makeupProfile, setMakeupProfile] = useState({ skin: 'Buğday', eyes: 'Kahverengi', hair: 'Siyah', outfit: '' });
  const [makeupResult, setMakeupResult] = useState<{styleName: string, tips: string[], recommendations: {productId: string, reason: string}[]} | null>(null);

  // Astro Stylist State
  const [selectedSign, setSelectedSign] = useState<ZodiacSign | null>(null);
  const [astroResult, setAstroResult] = useState<{horoscope: string, luckyColor: string, styleKeyword: string, recommendations: {productId: string, reason: string}[]} | null>(null);

  // Live State
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [audioVolume, setAudioVolume] = useState(0); // 0 to 100
  const [liveVisualResults, setLiveVisualResults] = useState<Product[]>([]);
  const [isVisualSearching, setIsVisualSearching] = useState(false);
  const [liveVideoUrl, setLiveVideoUrl] = useState<string | null>(null); 
  const [isGeneratingLiveVideo, setIsGeneratingLiveVideo] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const sessionRef = useRef<any>(null); 
  
  useEffect(() => {
    if (messages.length === 0) {
      const role = gender === 'MEN' ? 'Erkek Stil Danışmanı' : 'Kadın Giyim & Makyaj Uzmanı';
      const roleEn = gender === 'MEN' ? 'Men\'s Style Consultant' : 'Women\'s Fashion & Makeup Expert';
      
      const greeting = language === 'TR' 
        ? `Merhaba! Ben ModaBey ${role}. İade süreçleri, kumaş bakımı, kargo durumu, mağaza lokasyonları veya moda terimleri hakkında size nasıl yardımcı olabilirim?`
        : `Hello! I am your ModaBey ${roleEn}. How can I help you regarding returns, fabric care, shipping status, store locations or general fashion terms?`;
      setMessages([{role: 'model', text: greeting}]);
    }
    return () => {
        stopLiveSession();
    };
  }, [language, gender]);

  // --- Handlers ---

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;
    const userMsg = inputText;
    setInputText('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      let location;
      if (userMsg.toLowerCase().includes('mağaza') || userMsg.toLowerCase().includes('store') || userMsg.toLowerCase().includes('nerede') || userMsg.toLowerCase().includes('where')) {
        try {
           const pos: GeolocationPosition = await new Promise((resolve, reject) => {
             navigator.geolocation.getCurrentPosition(resolve, reject);
           });
           location = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        } catch (e) {
          console.warn("Location permission denied");
        }
      }

      const promptWithLang = `${userMsg} (Respond in ${language === 'TR' ? 'Turkish' : 'English'}. User Gender: ${gender})`;
      
      const response = await generateFashionAdvice(promptWithLang, location);
      setMessages(prev => [...prev, { role: 'model', text: response.text || "Bir hata oluştu.", grounding: response.grounding }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: T.aiChatError }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateDesign = async (overridePrompt?: string) => {
    const basePrompt = overridePrompt || designPrompt;
    if (!basePrompt) return;
    if(overridePrompt) setDesignPrompt(overridePrompt);

    // Append Accessories to Prompt
    let finalPrompt = basePrompt;
    const accessoryDescriptions: Record<string, string> = {
        'tie': ', wearing a stylish silk necktie',
        'square': ', with a silk pocket square',
        'watch': ', wearing a luxury wrist watch',
    };
    
    selectedAccessories.forEach(acc => {
        if(accessoryDescriptions[acc]) {
            finalPrompt += accessoryDescriptions[acc];
        }
    });

    finalPrompt += gender === 'MEN' ? ' (Men\'s Fashion)' : ' (Women\'s Fashion)';

    setIsLoading(true);
    setGeneratedImage(null);
    try {
        if (designMode === 'combine') {
            const wardrobeContext = selectedWardrobeItem 
                ? `${selectedWardrobeItem.color} ${selectedWardrobeItem.category} (${selectedWardrobeItem.style})` 
                : undefined;

            if (maxBudget || isCapsuleMode) {
                const img = await optimizeBudgetOutfit(finalPrompt, Number(maxBudget) || 0, isCapsuleMode, PRODUCTS, wardrobeContext);
                setGeneratedImage(img);
            } else {
                const img = await generateOutfitCombination(finalPrompt, selectedModel.description, wardrobeContext);
                setGeneratedImage(img);
            }
        } else if (designMode === 'create') {
            const img = await generateClothingDesign(finalPrompt, "1K", selectedModel.description);
            setGeneratedImage(img);
        } else if (designMode === 'edit' && uploadForEdit) {
            const img = await editClothingImage(uploadForEdit, finalPrompt);
            setGeneratedImage(img);
        }
    } catch (e) {
        alert("Görsel oluşturulamadı.");
    } finally {
        setIsLoading(false);
    }
  };

  const handleGenerateVideo = async () => {
      if (!videoPromptImg) return;
      setIsLoading(true);
      setGeneratedVideo(null);
      try {
          const videoUrl = await generateRunwayVideo(videoPromptImg, videoEnv);
          setGeneratedVideo(videoUrl);
      } catch (e) {
          alert("Video oluşturulamadı. Lütfen daha sonra tekrar deneyin.");
      } finally {
          setIsLoading(false);
      }
  }

  const handleMakeupAdvice = async () => {
      setIsLoading(true);
      setMakeupResult(null);
      try {
          const result = await generateMakeupAdvice(makeupProfile, PRODUCTS);
          setMakeupResult(result);
      } catch (e) {
          alert("Makyaj tavsiyesi alınamadı.");
      } finally {
          setIsLoading(false);
      }
  }

  const handleAstroStyle = async (overrideSign?: ZodiacSign) => {
      const signToUse = overrideSign || selectedSign;
      if(!signToUse) return;
      
      if (overrideSign) setSelectedSign(overrideSign);

      setIsLoading(true);
      setAstroResult(null);
      try {
          localStorage.setItem('userZodiacSign', signToUse);
          const genderProducts = PRODUCTS.filter(p => p.gender === gender);
          const result = await generateAstroStyle(signToUse, gender, genderProducts);
          setAstroResult(result);
      } catch (e) {
          alert("Astro analiz başarısız.");
      } finally {
          setIsLoading(false);
      }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (s: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => setter(reader.result as string);
        reader.readAsDataURL(file);
    }
  };

  const handleWardrobeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      
      setIsAnalyzingWardrobe(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
          const base64Data = reader.result as string;
          try {
              const analysis = await analyzeWardrobeItem(base64Data);
              const newItem: WardrobeItem = {
                  id: Date.now().toString(),
                  image: base64Data,
                  category: analysis.category,
                  color: analysis.color,
                  style: analysis.style,
                  notes: analysis.notes
              };
              setWardrobe(prev => [newItem, ...prev]);
          } catch(e) {
              alert("Analiz başarısız.");
          } finally {
              setIsAnalyzingWardrobe(false);
          }
      };
      reader.readAsDataURL(file);
  }

  // --- Live API Visual Search Handler ---
  const handleLiveImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setIsVisualSearching(true);
      setLiveVisualResults([]);

      const reader = new FileReader();
      reader.onloadend = async () => {
          const base64Data = reader.result as string;
          
          if (sessionRef.current && isLiveConnected) {
             const cleanBase64 = base64Data.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");
             sessionRef.current.then((session: any) => {
                 session.sendRealtimeInput([{
                     mimeType: "image/jpeg",
                     data: cleanBase64
                 }]);
             });
          }

          try {
             const genderProducts = PRODUCTS.filter(p => p.gender === gender);
             const result = await findSimilarProductsFromImage(base64Data, genderProducts);
             if(result && result.matchedProductIds) {
                 const matched = PRODUCTS.filter(p => result.matchedProductIds.includes(p.id));
                 setLiveVisualResults(matched);
             }
          } catch (e) {
              console.error("Visual Search failed", e);
          } finally {
              setIsVisualSearching(false);
          }
      };
      reader.readAsDataURL(file);
  }

  const handleLiveTextAction = (text: string) => {
      if(sessionRef.current && isLiveConnected) {
          sessionRef.current.then((session: any) => {
               session.sendRealtimeInput([{ text: text }]);
          });
      }
  }


  // --- Live API Implementation ---
  const startLiveSession = async () => {
    if (!checkApiKey()) return alert("API Key Required");
    setIsLiveConnected(true);
    setLiveVideoUrl(null); 
    
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        audioContextRef.current = audioContext;
        
        const inputCtx = audioContextRef.current;
        const source = inputCtx.createMediaStreamSource(stream);
        
        const analyser = inputCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        analyserRef.current = analyser;

        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        
        const updateVisualizer = () => {
            if (!analyserRef.current) return;
            const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
            analyserRef.current.getByteFrequencyData(dataArray);
            
            let sum = 0;
            for(let i = 0; i < dataArray.length; i++) {
                sum += dataArray[i];
            }
            const average = sum / dataArray.length;
            setAudioVolume(average); 
            
            if (isLiveConnected) {
                animationFrameRef.current = requestAnimationFrame(updateVisualizer);
            }
        };
        updateVisualizer();

        const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        let nextStartTime = 0;

        const genderContext = gender === 'MEN' ? 'Men' : 'Women';
        const roleContext = gender === 'MEN' ? 'Erkek Stil Danışmanı' : 'Kadın Giyim ve Makyaj Uzmanı';
        
        const systemInstructionTR = `Sen ModaBey mağazasının profesyonel, samimi ve dürüst ${roleContext}sın. Türkçe konuş. Samimi ol.
                Hedef Kitle: ${gender === 'WOMEN' ? 'Kadın.' : 'Erkek.'}
                Kullanıcı Özellikleri: ${selectedModel.description}.
                ÖZEL YETENEKLERİN: 
                1. GÜNLÜK İLHAM: Enerjik, trend fikirler ver. 
                2. SAÇ VE MAKYAJ/SAKAL UYUMU: Yüz şekline göre öneri yap.
                3. GÖRSEL ANALİZ: Fotoğraf gelirse analiz et.
                4. ALIŞVERİŞ ARKADAŞI: Dürüst ol.
                5. VİDEO OLUŞTURMA: Kullanıcı "Bunu videoda görebilir miyim?", "Nasıl durur?", "Podyumda göster" gibi şeyler söylerse 'generate_runway_preview' aracını çağır.`;

        const systemInstructionEN = `You are the ${genderContext}'s Stylist. Speak English.
                User Traits: ${selectedModel.description}.
                SKILLS: 
                1. INSPIRATION. 
                2. HAIR/BEARD MATCH.
                3. VISUAL ANALYSIS.
                4. SHOPPING COMPANION.
                5. VIDEO GENERATION: If user asks "Can I see a video?", "Show me on runway", call 'generate_runway_preview' tool.`;

        const sessionPromise = ai.live.connect({
            model: 'gemini-2.5-flash-native-audio-preview-09-2025',
            callbacks: {
                onopen: () => {
                    console.log("Live Session Open");
                    processor.onaudioprocess = (e) => {
                        const inputData = e.inputBuffer.getChannelData(0);
                        const blob = createPcmBlob(inputData);
                        sessionPromise.then(session => session.sendRealtimeInput({ media: blob }));
                    };
                    analyser.connect(processor);
                    processor.connect(inputCtx.destination);
                },
                onmessage: async (msg: LiveServerMessage) => {
                    const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
                    if (audioData) {
                        const binaryStr = atob(audioData);
                        const len = binaryStr.length;
                        const bytes = new Uint8Array(len);
                        for(let i=0; i<len; i++) bytes[i] = binaryStr.charCodeAt(i);
                        
                        const dataInt16 = new Int16Array(bytes.buffer);
                        const audioBuffer = outputCtx.createBuffer(1, dataInt16.length, 24000);
                        const channelData = audioBuffer.getChannelData(0);
                        for(let i=0; i<dataInt16.length; i++) {
                            channelData[i] = dataInt16[i] / 32768.0;
                        }

                        const src = outputCtx.createBufferSource();
                        src.buffer = audioBuffer;
                        src.connect(outputCtx.destination);
                        
                        nextStartTime = Math.max(outputCtx.currentTime, nextStartTime);
                        src.start(nextStartTime);
                        nextStartTime += audioBuffer.duration;
                    }

                    if (msg.toolCall) {
                        for (const fc of msg.toolCall.functionCalls) {
                            if (fc.name === 'generate_runway_preview') {
                                const description = fc.args['description'] as string;
                                setIsGeneratingLiveVideo(true);
                                const placeholderImg = gender === 'MEN' 
                                    ? 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=300&auto=format&fit=crop' 
                                    : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop';
                                
                                try {
                                    const resp = await fetch(placeholderImg);
                                    const blob = await resp.blob();
                                    const reader = new FileReader();
                                    reader.onloadend = async () => {
                                        const base64 = reader.result as string;
                                        try {
                                           const videoUrl = await generateRunwayVideo(base64, "Runway");
                                           setLiveVideoUrl(videoUrl);
                                           setIsGeneratingLiveVideo(false);
                                           
                                           sessionPromise.then(s => s.sendToolResponse({
                                               functionResponses: {
                                                   id: fc.id,
                                                   name: fc.name,
                                                   response: { result: "Video generated and displayed to user." }
                                               }
                                           }));

                                        } catch (err) {
                                            console.error("Video Gen Failed", err);
                                            setIsGeneratingLiveVideo(false);
                                        }
                                    };
                                    reader.readAsDataURL(blob);
                                } catch (e) {
                                    console.error("Fetch placeholder failed", e);
                                    setIsGeneratingLiveVideo(false);
                                }
                            }
                        }
                    }

                },
                onclose: () => setIsLiveConnected(false),
                onerror: (e) => console.error(e)
            },
            config: {
                responseModalities: [Modality.AUDIO],
                systemInstruction: language === 'TR' ? systemInstructionTR : systemInstructionEN,
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: gender === 'WOMEN' ? 'Aoede' : 'Kore' }} 
                },
                tools: [{ functionDeclarations: [LIVE_VIDEO_TOOL] }] 
            }
        });
        
        sessionRef.current = sessionPromise;

    } catch (e) {
        console.error(e);
        setIsLiveConnected(false);
    }
  };

  const stopLiveSession = () => {
     if (streamRef.current) {
         streamRef.current.getTracks().forEach(t => t.stop());
         streamRef.current = null;
     }
     if (audioContextRef.current) {
         audioContextRef.current.close();
         audioContextRef.current = null;
     }
     if (animationFrameRef.current) {
         cancelAnimationFrame(animationFrameRef.current);
         animationFrameRef.current = null;
     }
     setIsLiveConnected(false);
     setAudioVolume(0);
     sessionRef.current = null;
  };


  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-5xl h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className={`text-white p-4 flex justify-between items-center z-10 ${gender === 'WOMEN' ? 'bg-rose-900' : 'bg-slate-900'}`}>
          <div className="flex items-center gap-2">
            <Sparkles className="text-yellow-400" />
            <h2 className="text-xl font-bold">{T.aiStudioTitle} ({gender === 'MEN' ? T.genderMen : T.genderWomen})</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full"><X /></button>
        </div>

        {/* Tabs */}
        <div className="flex border-b bg-slate-50 overflow-x-auto z-10">
          {[
            { id: 'chat', label: T.aiTabChat, icon: Search },
            { id: 'wardrobe', label: T.aiTabWardrobe, icon: DoorOpen }, 
            { id: 'astro', label: T.aiTabAstro, icon: Star },
            ...(gender === 'WOMEN' ? [{ id: 'makeup', label: T.aiTabMakeup, icon: Palette }] : []), 
            // Removed Social (Instagram), Size (Beden), Quest (Görev), Calendar (Takvim) Tabs
            { id: 'design', label: T.aiTabDesign, icon: ImageIcon },
            { id: 'archive', label: T.aiTabArchive, icon: Archive },
            { id: 'video', label: T.aiTabVideo, icon: Video },
            { id: 'live', label: T.aiTabLive, icon: Mic },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-4 flex flex-col md:flex-row items-center justify-center gap-2 font-medium transition-colors min-w-[100px] ${activeTab === tab.id ? (gender === 'WOMEN' ? 'bg-white text-rose-600 border-b-2 border-rose-600' : 'bg-white text-blue-600 border-b-2 border-blue-600') : 'text-slate-500 hover:bg-slate-100'}`}
            >
              <tab.icon size={20} />
              <span className="text-sm md:text-base text-center">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-0 bg-slate-50 relative">
          
          {/* --- Chat Tab --- */}
          {activeTab === 'chat' && (
            <div className="relative flex flex-col h-full rounded-b-xl overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center z-0"></div>
                <div className="absolute inset-0 bg-slate-50/90 backdrop-blur-sm z-0"></div>
                
                <div className="relative z-10 flex flex-col h-full p-6">
                    <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
                        {messages.map((m, idx) => (
                            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] p-4 rounded-xl ${m.role === 'user' ? (gender === 'WOMEN' ? 'bg-rose-600 text-white' : 'bg-blue-600 text-white') : 'bg-white border text-slate-800 shadow-sm'}`}>
                                <p>{m.text}</p>
                            </div>
                            </div>
                        ))}
                        {isLoading && <div className="flex justify-start"><div className="bg-white p-3 rounded-xl shadow-sm"><Loader2 className="animate-spin text-slate-400"/></div></div>}
                    </div>
                    <div className="bg-white p-2 rounded-xl shadow-sm border flex gap-2">
                        <input 
                        type="text" 
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder={T.aiChatPlaceholder}
                        className="flex-1 p-2 outline-none"
                        />
                        <button onClick={handleSendMessage} className={`${gender === 'WOMEN' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-blue-600 hover:bg-blue-700'} text-white p-2 rounded-lg`}>
                        <Send size={20} />
                        </button>
                    </div>
                </div>
            </div>
          )}

           {/* --- ASTRO STYLIST TAB --- */}
           {activeTab === 'astro' && (
               <div className="relative flex flex-col h-full rounded-b-xl overflow-hidden">
                   {/* Mystical Background */}
                   <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=2094&auto=format&fit=crop')] bg-cover bg-center z-0"></div>
                   <div className="absolute inset-0 bg-indigo-950/80 backdrop-blur-sm z-0"></div>
                   
                   <div className="relative z-10 h-full p-6 flex flex-col items-center">
                       <h3 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-purple-400 mb-2 flex items-center gap-2">
                           <Moon className="text-yellow-300"/> {T.aiAstroTitle}
                       </h3>
                       <p className="text-white/70 mb-8 max-w-md text-center">{T.aiAstroDesc}</p>

                       {!astroResult ? (
                           <div className="w-full max-w-4xl">
                               <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                                   {ZODIAC_SIGNS.map(sign => (
                                       <button
                                           key={sign.id}
                                           onClick={() => handleAstroStyle(sign.id)}
                                           className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${selectedSign === sign.id ? 'bg-white/20 border-yellow-400 scale-105 shadow-glow' : 'bg-white/5 border-white/10 hover:bg-white/10 hover:scale-105'}`}
                                       >
                                           <span className="text-3xl">{sign.symbol}</span>
                                           <span className="text-xs text-white font-bold">{sign.label[language]}</span>
                                           <span className="text-[9px] text-white/50">{sign.dates}</span>
                                       </button>
                                   ))}
                               </div>
                               {isLoading && (
                                   <div className="mt-8 flex justify-center">
                                       <div className="bg-white/20 px-6 py-3 rounded-full flex items-center gap-2 text-white font-bold backdrop-blur-sm">
                                           <Loader2 className="animate-spin text-yellow-300"/> Analyzing Stars...
                                       </div>
                                   </div>
                               )}
                           </div>
                       ) : (
                           <div className="w-full max-w-4xl flex flex-col gap-6 animate-fade-in-up">
                               <div className="bg-black/30 backdrop-blur-md p-6 rounded-2xl border border-white/10 text-white relative overflow-hidden">
                                   <div className="absolute top-0 right-0 p-4 opacity-10"><Moon size={100}/></div>
                                   <div className="flex items-start gap-4 z-10 relative">
                                       <div className="p-4 bg-white/10 rounded-full text-4xl">
                                           {ZODIAC_SIGNS.find(z => z.id === selectedSign)?.symbol}
                                       </div>
                                       <div>
                                           <h4 className="text-2xl font-bold text-yellow-300 mb-2">{ZODIAC_SIGNS.find(z => z.id === selectedSign)?.label[language]} Daily Scope</h4>
                                           <p className="text-lg leading-relaxed font-light">{astroResult.horoscope}</p>
                                           <div className="flex gap-4 mt-4">
                                               <div className="bg-white/10 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2">
                                                   <Palette size={12}/> Color: <span className="text-yellow-300">{astroResult.luckyColor}</span>
                                               </div>
                                               <div className="bg-white/10 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2">
                                                   <Sparkles size={12}/> Style: <span className="text-purple-300">{astroResult.styleKeyword}</span>
                                               </div>
                                           </div>
                                       </div>
                                   </div>
                               </div>

                               <h4 className="text-white font-bold text-lg flex items-center gap-2"><ShoppingBag size={18}/> {T.aiLiveFoundProducts}</h4>
                               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                   {astroResult.recommendations.map((rec, idx) => {
                                       const product = PRODUCTS.find(p => p.id === rec.productId);
                                       if (!product) return null;
                                       return (
                                           <div key={idx} className="bg-white rounded-xl overflow-hidden flex shadow-lg group">
                                               <div className="w-1/3 bg-slate-200">
                                                   <img src={product.image} className="w-full h-full object-cover" alt={product.name}/>
                                               </div>
                                               <div className="p-4 flex-1 flex flex-col justify-between">
                                                   <div>
                                                       <h5 className="font-bold text-slate-800">{product.name}</h5>
                                                       <p className="text-xs text-purple-600 mt-1 italic">"{rec.reason}"</p>
                                                   </div>
                                                   {addToCart && (
                                                       <button 
                                                           onClick={() => addToCart(product)}
                                                           className="mt-2 bg-slate-900 text-white text-xs py-2 px-4 rounded-lg font-bold hover:bg-black w-fit"
                                                       >
                                                           {T.addToCart}
                                                       </button>
                                                   )}
                                               </div>
                                           </div>
                                       )
                                   })}
                               </div>
                               <button onClick={() => setAstroResult(null)} className="mx-auto text-white/50 hover:text-white underline">New Sign</button>
                           </div>
                       )}
                   </div>
               </div>
           )}

           {/* --- MAKEUP STYLIST TAB --- */}
           {activeTab === 'makeup' && gender === 'WOMEN' && (
               <div className="relative flex flex-col h-full rounded-b-xl overflow-hidden">
                   <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=2071&auto=format&fit=crop')] bg-cover bg-center z-0"></div>
                   <div className="absolute inset-0 bg-white/85 backdrop-blur-sm z-0"></div>
                   
                   <div className="relative z-10 flex flex-col md:flex-row h-full gap-6 p-6">
                        <div className="md:w-1/3 bg-white/90 backdrop-blur p-6 rounded-xl border shadow-sm h-fit">
                            <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-rose-700"><Palette size={20}/> {T.aiTabMakeup}</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm text-slate-600 mb-1">{T.aiMakeupSkin}</label>
                                    <select value={makeupProfile.skin} onChange={(e) => setMakeupProfile({...makeupProfile, skin: e.target.value})} className="w-full border p-2 rounded-lg">
                                        <option value="Açık/Beyaz">Açık / Beyaz</option>
                                        <option value="Buğday">Buğday / Medium</option>
                                        <option value="Esmer/Koyu">Esmer / Koyu</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-600 mb-1">{T.aiMakeupEyes}</label>
                                    <select value={makeupProfile.eyes} onChange={(e) => setMakeupProfile({...makeupProfile, eyes: e.target.value})} className="w-full border p-2 rounded-lg">
                                        <option value="Kahverengi">Kahverengi</option>
                                        <option value="Mavi">Mavi</option>
                                        <option value="Yeşil">Yeşil</option>
                                        <option value="Ela">Ela</option>
                                        <option value="Siyah">Siyah</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-600 mb-1">{T.aiMakeupHair}</label>
                                    <select value={makeupProfile.hair} onChange={(e) => setMakeupProfile({...makeupProfile, hair: e.target.value})} className="w-full border p-2 rounded-lg">
                                        <option value="Siyah">Siyah</option>
                                        <option value="Kahverengi">Kahverengi</option>
                                        <option value="Sarı">Sarı / Platin</option>
                                        <option value="Kızıl">Kızıl / Bakır</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-600 mb-1">{T.aiMakeupOutfit}</label>
                                    <input 
                                        type="text" 
                                        placeholder="Örn: Siyah Abiye Elbise" 
                                        value={makeupProfile.outfit} 
                                        onChange={(e) => setMakeupProfile({...makeupProfile, outfit: e.target.value})} 
                                        className="w-full border p-2 rounded-lg"
                                    />
                                </div>
                                <button 
                                    onClick={handleMakeupAdvice}
                                    disabled={isLoading}
                                    className="w-full bg-rose-600 text-white py-3 rounded-lg font-bold hover:bg-rose-700 disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {isLoading ? <Loader2 className="animate-spin" size={16}/> : <Sparkles size={16}/>}
                                    {T.aiMakeupBtn}
                                </button>
                            </div>
                        </div>

                        <div className="md:w-2/3 flex-1 bg-rose-50/80 backdrop-blur rounded-xl p-6 overflow-y-auto border border-rose-100">
                             {makeupResult ? (
                                <div className="space-y-6 animate-fade-in-up">
                                    <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-rose-500">
                                        <h4 className="font-bold text-xl text-rose-700 mb-2">{makeupResult.styleName}</h4>
                                        <ul className="list-disc list-inside space-y-2 text-slate-700">
                                            {makeupResult.tips.map((tip, i) => (
                                                <li key={i}>{tip}</li>
                                            ))}
                                        </ul>
                                    </div>
                                    <h4 className="font-bold text-slate-700 flex items-center gap-2"><ShoppingBag size={18}/> Önerilen Ürünler:</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {makeupResult.recommendations.map((rec, idx) => {
                                            const product = PRODUCTS.find(p => p.id === rec.productId);
                                            if (!product) return null;
                                            return (
                                                <div key={idx} className="bg-white rounded-xl overflow-hidden shadow-sm border flex flex-col group">
                                                    <div className="h-32 bg-slate-200 overflow-hidden relative">
                                                        <img src={product.image} className="w-full h-full object-cover" alt={product.name}/>
                                                        <span className="absolute top-2 right-2 bg-white px-2 py-1 rounded text-xs font-bold shadow-sm">{product.price} ₺</span>
                                                    </div>
                                                    <div className="p-3 flex-1 flex flex-col">
                                                        <h5 className="font-bold text-sm mb-1">{product.name}</h5>
                                                        <div className="bg-rose-50 p-2 rounded text-xs text-rose-700 mb-3 italic border border-rose-100">
                                                            "{rec.reason}"
                                                        </div>
                                                        {addToCart && (
                                                            <button 
                                                                onClick={() => addToCart(product)}
                                                                className="mt-auto w-full bg-rose-600 text-white text-xs py-2 rounded font-bold hover:bg-rose-700 flex items-center justify-center gap-1"
                                                            >
                                                                <ShoppingCart size={12}/> {T.addToCart}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-rose-800/50">
                                    <Palette size={64} className="mb-4 opacity-40"/>
                                    <p className="text-center max-w-sm font-medium">
                                        {language === 'TR' ? 'Profilinizi oluşturun, AI size en uygun makyaj stilini ve ürünleri belirlesin.' : 'Create your profile, let AI determine the best makeup style and products for you.'}
                                    </p>
                                </div>
                            )}
                        </div>
                   </div>
               </div>
           )}

          {/* --- WARDROBE TAB --- */}
          {activeTab === 'wardrobe' && (
              <div className="relative flex flex-col h-full rounded-b-xl overflow-hidden">
                  <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1558997519-83ea9252edf8?q=80&w=1974&auto=format&fit=crop')] bg-cover bg-center z-0"></div>
                  <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-0"></div>
                  
                  <div className="relative z-10 flex flex-col h-full p-6">
                      <div className="flex justify-between items-end mb-6">
                          <div>
                              <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                                  <DoorOpen className="text-orange-600" /> {T.aiWardrobeTitle}
                              </h3>
                              <p className="text-slate-500">{T.aiWardrobeDesc}</p>
                          </div>
                          <div className="relative">
                              <button className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white font-bold transition-colors ${gender === 'WOMEN' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
                                  {isAnalyzingWardrobe ? <Loader2 className="animate-spin" size={18}/> : <Plus size={18} />}
                                  {T.aiWardrobeUpload}
                              </button>
                              <input type="file" accept="image/*" onChange={handleWardrobeUpload} className="absolute inset-0 opacity-0 cursor-pointer" disabled={isAnalyzingWardrobe}/>
                          </div>
                      </div>

                      {isAnalyzingWardrobe && (
                          <div className="bg-blue-50 border border-blue-200 p-4 rounded-xl mb-6 flex items-center gap-3 animate-fade-in-down">
                              <Loader2 className="animate-spin text-blue-600"/>
                              <span className="text-blue-800 font-medium">{T.aiWardrobeAnalyzing}</span>
                          </div>
                      )}

                      <div className="flex-1 overflow-y-auto pr-2">
                          {wardrobe.length === 0 ? (
                              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                  <DoorOpen size={64} className="mb-4 opacity-50"/>
                                  <p>{T.aiWardrobeEmpty}</p>
                              </div>
                          ) : (
                              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                  {wardrobe.map(item => (
                                      <div key={item.id} className="bg-white p-3 rounded-xl shadow-sm border border-slate-100 group hover:shadow-md transition-all">
                                          <div className="relative h-48 rounded-lg overflow-hidden bg-slate-50 mb-3">
                                              <img src={item.image} className="w-full h-full object-cover" alt={item.category}/>
                                              <div className="absolute top-2 right-2 flex gap-1">
                                                  <span className="bg-black/60 text-white text-[10px] px-2 py-0.5 rounded backdrop-blur-sm">{item.category}</span>
                                              </div>
                                          </div>
                                          <div>
                                              <div className="flex gap-2 mb-2">
                                                  <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">{item.color}</span>
                                                  <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">{item.style}</span>
                                              </div>
                                              <p className="text-xs text-slate-500 italic line-clamp-2">{item.notes}</p>
                                          </div>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  </div>
              </div>
          )}

          {/* --- STYLE ARCHIVE TAB --- */}
          {activeTab === 'archive' && (
              <div className="relative flex flex-col h-full rounded-b-xl overflow-hidden">
                  <div className="absolute inset-0 bg-slate-50 z-0"></div>
                  <div className="relative z-10 flex flex-col h-full p-6">
                       <div className="mb-6">
                          <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                              <History className="text-purple-600" /> {T.aiArchiveTitle}
                          </h3>
                          <p className="text-slate-500">{T.aiArchiveDesc}</p>
                      </div>
                      <div className="flex-1 overflow-y-auto pr-4">
                         <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
                              {STYLE_ARCHIVE_MOCK.map((item, index) => (
                                  <div key={item.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-100 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                                          {item.type === 'DESIGN' && <Sparkles size={18} className="text-purple-600"/>}
                                          {item.type === 'PURCHASE' && <ShoppingBag size={18} className="text-blue-600"/>}
                                          {item.type === 'SAVED_TREND' && <TrendingUp size={18} className="text-pink-600"/>}
                                      </div>
                                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
                                          <div className="flex justify-between items-start mb-2">
                                              <span className="font-bold text-slate-700 text-lg">{item.title}</span>
                                              <time className="font-mono text-xs text-slate-400">{item.date}</time>
                                          </div>
                                          {item.image && (
                                              <div className="mb-3 rounded-lg overflow-hidden h-32 w-full">
                                                  <img src={item.image} alt={item.title} className="w-full h-full object-cover"/>
                                              </div>
                                          )}
                                          <div className="bg-blue-50 p-2 rounded text-xs text-slate-700 italic border-l-2 border-blue-400">
                                              <span className="font-bold text-blue-600 not-italic mr-1">AI:</span> 
                                              {item.aiNote[language]}
                                          </div>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  </div>
              </div>
          )}

          {/* --- Design Tab --- */}
          {activeTab === 'design' && (
             <div className="relative flex flex-col h-full rounded-b-xl overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center z-0"></div>
                <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-0"></div>

                <div className="relative z-10 flex flex-col h-full gap-6 p-6">
                    <div className="flex-1 flex flex-col md:flex-row gap-6">
                        <div className="md:w-1/2 flex flex-col gap-4">
                            {designMode !== 'edit' && (
                                <div className="bg-white/90 backdrop-blur p-4 rounded-xl border shadow-sm">
                                    <label className="block text-sm font-bold text-slate-700 mb-3">{T.aiDesignModelSelect}</label>
                                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-1">
                                        {(VIRTUAL_MODELS[gender] || []).map(model => (
                                            <button
                                                key={model.id}
                                                onClick={() => setSelectedModel(model)}
                                                className={`p-2 rounded-lg text-left text-sm border transition-all ${selectedModel.id === model.id ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' : 'border-slate-200 hover:border-slate-300 bg-white'}`}
                                            >
                                                <div className="font-bold text-slate-800">{model.name}</div>
                                                <div className="text-xs text-slate-500 truncate">{model.description.split(',')[0]}</div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                             {/* Templates - Filtered by Gender */}
                             {designMode === 'combine' && (
                                <>
                                    {/* Wardrobe Integration in Design */}
                                    {wardrobe.length > 0 && (
                                        <div className="bg-white/90 backdrop-blur p-4 rounded-xl border shadow-sm">
                                            <label className="block text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                                                <DoorOpen size={16}/> Dolabımdan Kullan
                                            </label>
                                            <div className="flex gap-2 overflow-x-auto pb-2">
                                                <button 
                                                    onClick={() => setSelectedWardrobeItem(null)}
                                                    className={`min-w-[80px] h-20 rounded-lg border-2 flex items-center justify-center text-xs text-slate-500 ${!selectedWardrobeItem ? 'border-black bg-slate-100' : 'border-dashed border-slate-300'}`}
                                                >
                                                    Kullanma
                                                </button>
                                                {wardrobe.map(item => (
                                                    <button
                                                        key={item.id}
                                                        onClick={() => setSelectedWardrobeItem(item)}
                                                        className={`min-w-[80px] h-20 rounded-lg border-2 overflow-hidden relative ${selectedWardrobeItem?.id === item.id ? 'border-blue-600 ring-2 ring-blue-200' : 'border-slate-200'}`}
                                                    >
                                                        <img src={item.image} className="w-full h-full object-cover" alt="w"/>
                                                    </button>
                                                ))}
                                            </div>
                                            {selectedWardrobeItem && (
                                                <p className="text-xs text-blue-600 mt-2 font-medium">
                                                    Seçilen: {selectedWardrobeItem.category} ({selectedWardrobeItem.color}) - AI bu parçayı kombine dahil edecek.
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    <div className="bg-white/90 backdrop-blur p-4 rounded-xl border shadow-sm">
                                        <label className="block text-sm font-bold text-slate-700 mb-3">{T.aiDesignTemplates}</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {(OUTFIT_TEMPLATES[gender] || []).map(template => (
                                                <button
                                                    key={template.id}
                                                    onClick={() => handleGenerateDesign(template.prompt[language])}
                                                    disabled={isLoading}
                                                    className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors flex items-center justify-center gap-2 text-center"
                                                >
                                                    <Sparkles size={14} className="text-blue-500"/>
                                                    {template.label[language]}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* BUDGET & CAPSULE FEATURES */}
                                    <div className="bg-white/90 backdrop-blur p-4 rounded-xl border shadow-sm">
                                        <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">Gelişmiş Filtreler</h4>
                                        <div className="flex gap-4">
                                            <div className="flex-1">
                                                <label className="block text-xs font-semibold text-slate-600 mb-1">{T.aiDesignBudget}</label>
                                                <div className="relative">
                                                    <Coins size={14} className="absolute left-2 top-2.5 text-slate-400"/>
                                                    <input 
                                                        type="number" 
                                                        value={maxBudget}
                                                        onChange={(e) => setMaxBudget(e.target.value)}
                                                        placeholder={T.aiDesignBudgetPlace}
                                                        className="w-full pl-7 py-2 text-sm border rounded-lg"
                                                    />
                                                </div>
                                            </div>
                                            <div className="flex-1 flex flex-col justify-end">
                                                <button 
                                                    onClick={() => setIsCapsuleMode(!isCapsuleMode)}
                                                    className={`w-full py-2 text-sm border rounded-lg flex items-center justify-center gap-2 transition-all ${isCapsuleMode ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
                                                >
                                                    <Layers size={14}/> {T.aiDesignCapsule}
                                                </button>
                                            </div>
                                        </div>
                                        {isCapsuleMode && <p className="text-[10px] text-indigo-600 mt-2 font-medium">{T.aiDesignCapsuleDesc}</p>}
                                    </div>

                                    <div className="bg-white/90 backdrop-blur p-4 rounded-xl border shadow-sm">
                                        <label className="block text-sm font-bold text-slate-700 mb-3">{T.aiDesignEvents}</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {(EVENT_TEMPLATES[gender] || []).map(event => (
                                                 <button
                                                 key={event.id}
                                                 onClick={() => handleGenerateDesign(event.prompt[language])}
                                                 disabled={isLoading}
                                                 className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-purple-50 hover:text-purple-600 transition-colors flex items-center justify-center gap-2 text-center"
                                             >
                                                 <Calendar size={14} className="text-purple-500"/>
                                                 {event.label[language]}
                                             </button>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                            <div className="bg-white/90 backdrop-blur p-4 rounded-xl border shadow-sm">
                                <textarea 
                                    className="w-full p-3 rounded-lg bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none h-32 resize-none" 
                                    placeholder={language === 'TR' ? "Hayalindeki kıyafeti veya kombini anlat..." : "Describe your dream outfit or combination..."}
                                    value={designPrompt}
                                    onChange={(e) => setDesignPrompt(e.target.value)}
                                />
                            </div>
                            <button 
                                onClick={() => handleGenerateDesign()}
                                disabled={isLoading}
                                className={`w-full ${gender === 'WOMEN' ? 'bg-gradient-to-r from-rose-600 to-pink-600' : 'bg-gradient-to-r from-purple-600 to-blue-600'} text-white py-3 rounded-xl font-bold shadow-lg flex justify-center items-center gap-2`}
                            >
                                {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
                                {T.aiDesignBtnCreate}
                            </button>
                        </div>
                        
                        <div className="md:w-1/2 bg-white rounded-xl flex items-center justify-center overflow-hidden min-h-[300px] border-2 border-slate-200 shadow-md relative">
                            {isLoading ? <Loader2 size={48} className="animate-spin text-slate-400" /> : generatedImage ? <img src={generatedImage} className="w-full h-full object-contain" alt="Gen"/> : <ImageIcon size={48} className="text-slate-200"/>}
                        </div>
                    </div>
                </div>
             </div>
          )}

          {/* --- Video Tab --- */}
          {activeTab === 'video' && (
             <div className="relative flex flex-col h-full rounded-b-xl overflow-hidden">
                 <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1532453288672-3a27e9be9efd?q=80&w=1964&auto=format&fit=crop')] bg-cover bg-center z-0"></div>
                 <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm z-0"></div>
                 <div className="relative z-10 flex flex-col h-full gap-6 items-center p-6 overflow-y-auto">
                     <div className="w-full max-w-lg space-y-4 bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 text-white shadow-2xl">
                        <h3 className="text-xl font-bold text-center flex items-center justify-center gap-2"><Video /> {T.aiVideoTitle}</h3>
                        <div className="border-2 border-dashed border-white/30 rounded-xl p-8 flex flex-col items-center justify-center bg-white/5 cursor-pointer relative h-64 hover:bg-white/10 transition-colors">
                             {videoPromptImg ? (
                                 <img src={videoPromptImg} className="h-full object-contain" alt="Source" />
                             ) : (
                                 <div className="text-center text-white/50">
                                     <Video size={40} className="mx-auto mb-2" />
                                     <p>{T.aiDesignUpload}</p>
                                 </div>
                             )}
                             <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleFileUpload(e, setVideoPromptImg)} />
                        </div>
                        <button 
                            disabled={isLoading || !videoPromptImg}
                            onClick={handleGenerateVideo}
                            className={`w-full ${gender === 'WOMEN' ? 'bg-rose-600' : 'bg-blue-600'} text-white py-3 rounded-xl font-bold shadow-lg`}
                        >
                             {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
                             {T.aiVideoBtn}
                        </button>
                     </div>
                     {generatedVideo && (
                         <div className="w-full max-w-lg mt-4 rounded-xl overflow-hidden aspect-[9/16] shadow-2xl border-4 border-white/20">
                             <video src={generatedVideo} controls autoPlay loop className="w-full h-full object-cover" />
                         </div>
                     )}
                 </div>
             </div>
          )}

           {/* --- Live Tab --- */}
           {activeTab === 'live' && (
               <div className="relative flex flex-col h-full items-center justify-center text-center space-y-8 rounded-xl overflow-hidden bg-[url('https://images.unsplash.com/photo-1537832816519-689ad163238b?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center">
                   <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-0"></div>
                   <div className="relative z-10 w-full flex flex-col items-center">
                       {/* Visualizer */}
                       <div className={`relative w-48 h-48 rounded-full flex items-center justify-center transition-all duration-100 ${isLiveConnected ? (gender === 'WOMEN' ? 'ring-4 ring-rose-500/50' : 'ring-4 ring-blue-500/50') : 'ring-2 ring-white/20'}`}>
                           <div className={`w-32 h-32 rounded-full flex items-center justify-center z-20 shadow-2xl transition-all duration-500 ${isLiveConnected ? (gender === 'WOMEN' ? 'bg-gradient-to-br from-rose-500 to-pink-600' : 'bg-gradient-to-br from-blue-500 to-indigo-600') : 'bg-white/10 backdrop-blur-md'}`}>
                               <Mic size={48} className="text-white" />
                           </div>
                       </div>
                       
                       <div className="space-y-4 max-w-lg mt-12 text-white">
                           <h3 className="text-3xl font-bold tracking-tight">{isLiveConnected ? T.aiLiveListening : T.aiLiveTitle}</h3>
                           <p className="text-white/70 text-lg font-light">{T.aiLiveDesc}</p>
                           {!isLiveConnected && (
                               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left mt-8">
                                   <div className="bg-white/10 backdrop-blur p-4 rounded-xl border border-white/10 hover:bg-white/20 transition-colors">
                                       <div className={`font-bold flex items-center gap-2 text-sm ${gender === 'WOMEN' ? 'text-pink-200' : 'text-blue-200'}`}>
                                           <Sparkles size={16}/> 
                                           {gender === 'WOMEN' 
                                               ? (language === 'TR' ? 'Makyaj Önerileri' : 'Makeup Tips') 
                                               : (language === 'TR' ? 'Sakal & Tıraş Stili' : 'Beard & Shave Style')}
                                       </div>
                                       <p className="text-xs text-white/60 mt-1">
                                           {gender === 'WOMEN' 
                                               ? "Cilt tonuma hangi ruj gider?" 
                                               : "Yüz şeklime hangi sakal modeli yakışır?"}
                                       </p>
                                   </div>
                               </div>
                           )}
                       </div>

                       <div className="flex flex-col items-center gap-4 mt-6">
                            <button
                                onClick={isLiveConnected ? stopLiveSession : startLiveSession}
                                className={`px-10 py-4 rounded-full font-bold text-lg shadow-xl transition-all transform hover:scale-105 active:scale-95 ${isLiveConnected ? 'bg-white text-slate-900' : (gender === 'WOMEN' ? 'bg-rose-600 text-white' : 'bg-blue-600 text-white')}`}
                            >
                                {isLiveConnected ? T.aiLiveBtnStop : T.aiLiveBtnStart}
                            </button>
                            
                            {/* Women Specific Live Actions */}
                            {gender === 'WOMEN' && isLiveConnected && (
                                <div className="flex gap-2 animate-fade-in-up">
                                    <button 
                                        onClick={() => handleLiveTextAction(language === 'TR' ? "Bana yüz tipime uygun bir saç modeli önerir misin?" : "Can you suggest a hairstyle that fits my face shape?")}
                                        className="bg-white/20 backdrop-blur px-4 py-2 rounded-full text-white text-xs font-bold hover:bg-white/30 border border-white/30 flex items-center gap-1 transition-all"
                                    >
                                        <Scissors size={12}/> {T.aiLiveHairAdvice}
                                    </button>
                                    <button 
                                        onClick={() => handleLiveTextAction(language === 'TR' ? "Saç modelime ve makyaj tonlarıma uygun bir kıyafet kombini öner." : "Suggest an outfit that matches my hairstyle and makeup tones.")}
                                        className="bg-rose-500/80 backdrop-blur px-4 py-2 rounded-full text-white text-xs font-bold hover:bg-rose-600/80 border border-white/30 flex items-center gap-1 transition-all"
                                    >
                                        <Sparkles size={12}/> {T.aiLiveMakeupMatch}
                                    </button>
                                </div>
                            )}

                            {/* Men Specific Live Actions */}
                            {gender === 'MEN' && isLiveConnected && (
                                <div className="flex gap-2 animate-fade-in-up">
                                    <button 
                                        onClick={() => handleLiveTextAction(language === 'TR' ? "Yüz şeklime uygun sakal ve saç modeli önerir misin?" : "Can you suggest a beard and hairstyle that fits my face shape?")}
                                        className="bg-white/20 backdrop-blur px-4 py-2 rounded-full text-white text-xs font-bold hover:bg-white/30 border border-white/30 flex items-center gap-1 transition-all"
                                    >
                                        <Scissors size={12}/> {T.aiLiveBeardAdvice}
                                    </button>
                                    <button 
                                        onClick={() => handleLiveTextAction(language === 'TR' ? "Sakal stilime ve tıraşıma uygun kıyafet kombini öner." : "Suggest an outfit based on my beard/shave style.")}
                                        className="bg-blue-500/80 backdrop-blur px-4 py-2 rounded-full text-white text-xs font-bold hover:bg-blue-600/80 border border-white/30 flex items-center gap-1 transition-all"
                                    >
                                        <User size={12}/> {T.aiLiveShaveMatch}
                                    </button>
                                </div>
                            )}

                            {/* Visual Search Button */}
                            <div className="relative">
                                <button className="flex items-center gap-2 bg-white/10 backdrop-blur px-6 py-2 rounded-full text-white text-sm font-medium hover:bg-white/20 transition-colors border border-white/20">
                                    <Camera size={16}/> {T.aiLiveVisualSearchBtn}
                                </button>
                                <input type="file" accept="image/*" onChange={handleLiveImageUpload} className="absolute inset-0 opacity-0 cursor-pointer"/>
                            </div>
                       </div>

                        {/* INSTANT LIVE VIDEO OVERLAY */}
                        {(isGeneratingLiveVideo || liveVideoUrl) && (
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 w-48 aspect-[9/16] bg-black rounded-xl overflow-hidden shadow-2xl border-2 border-white/30 animate-fade-in-up">
                                {isGeneratingLiveVideo ? (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-white/80 bg-slate-900/80 backdrop-blur">
                                        <Loader2 className="animate-spin mb-2"/>
                                        <span className="text-[10px] text-center px-2">{T.aiLiveGeneratingVideo}</span>
                                    </div>
                                ) : liveVideoUrl ? (
                                    <video src={liveVideoUrl} autoPlay loop muted className="w-full h-full object-cover"/>
                                ) : null}
                            </div>
                        )}
                       
                       {/* Results */}
                       {(isVisualSearching || liveVisualResults.length > 0) && (
                           <div className="absolute bottom-0 w-full bg-slate-900/90 backdrop-blur-md border-t border-white/10 p-4 animate-slide-in-up transition-all">
                               {isVisualSearching ? (
                                   <div className="flex items-center justify-center gap-2 text-white py-4"><Loader2 className="animate-spin" size={20}/><span>Analiz ediliyor...</span></div>
                               ) : (
                                   <div className="max-w-4xl mx-auto">
                                       <div className="flex justify-between items-center mb-3">
                                           <h4 className="text-white text-sm font-bold flex items-center gap-2"><Sparkles size={14} className="text-pink-400"/> {T.aiLiveFoundProducts}</h4>
                                           <button onClick={() => setLiveVisualResults([])} className="text-white/50 hover:text-white"><X size={16}/></button>
                                       </div>
                                       <div className="flex gap-4 overflow-x-auto pb-2">
                                           {liveVisualResults.map(p => (
                                               <div key={p.id} className="min-w-[140px] bg-white rounded-lg overflow-hidden p-2 flex flex-col gap-2 cursor-pointer hover:scale-105 transition-transform">
                                                   <img src={p.image} className="w-full h-32 object-cover rounded-md" alt={p.name}/>
                                                   <div>
                                                       <p className="text-[10px] font-bold text-slate-800 line-clamp-1">{p.name}</p>
                                                       <p className="text-xs text-blue-600 font-bold">{p.price} ₺</p>
                                                   </div>
                                               </div>
                                           ))}
                                       </div>
                                   </div>
                               )}
                           </div>
                       )}
                   </div>
               </div>
           )}

        </div>
      </div>
    </div>
  );
};

export default AIStudio;
