
// ... existing imports
import { GoogleGenAI, LiveServerMessage, Modality, FunctionDeclaration, Type } from "@google/genai";

const apiKey = process.env.API_KEY || '';

export const ai = new GoogleGenAI({ apiKey });

export const checkApiKey = (): boolean => {
  return !!apiKey;
};

// ... existing functions ...

// --- Style Quest Generator (New Feature) ---
export const generateDailyQuest = async (gender: string, season: string) => {
    if (!apiKey) throw new Error("API Key eksik");

    const prompt = `
        You are a gamified fashion master.
        Generate a fun, daily fashion "Quest" or "Challenge" for a user.
        Gender: ${gender}
        Current Season: ${season}

        Task should be creative but achievable with a normal wardrobe (e.g., "Wear something with stripes", "Create a monochrome look").
        
        Return ONLY valid JSON:
        {
            "title": "Quest Title (Turkish)",
            "description": "Short description of the task (Turkish)",
            "xp": 150, // Between 100-300
            "difficulty": "EASY" // EASY, MEDIUM, or HARD
        }
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        const text = response.text;
        if (!text) throw new Error("Quest gen failed");
        return JSON.parse(text);
    } catch (e) {
        console.error("Quest Error", e);
        throw e;
    }
}


// ... rest of existing code (ensure all existing functions are kept) ...
// --- Calendar Outfit Suggestion (New Feature) ---
export const suggestOutfitForCalendarEvent = async (eventTitle: string, language: string) => {
    if (!apiKey) throw new Error("API Key eksik");

    const prompt = `
      Sen profesyonel bir erkek stil danışmanısın.
      Kullanıcının takviminde şu etkinlik var: "${eventTitle}".
      
      GÖREV:
      Bu etkinlik için uygun bir erkek kombini öner.
      Hava durumunu tahmin et (örneğin genel bir mevsimsel varsayım yap) ve ona göre kumaş öner.
      Renk uyumuna dikkat et.
      
      Cevabı şu dilde ver: ${language}.
      Cevap kısa, net ve motive edici olsun (Maksimum 3 cümle).
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Calendar Suggestion Error:", error);
        throw error;
    }
}

// --- Text Chat with Tools (Search & Maps) ---
export const generateFashionAdvice = async (prompt: string, location?: { lat: number, lng: number }) => {
  if (!apiKey) throw new Error("API Key eksik");

  // Configure tools based on availability and request
  const tools: any[] = [];
  const toolConfig: any = {};

  // Add Google Search for trends/news
  tools.push({ googleSearch: {} });

  // Add Maps if location is provided (for store finding)
  if (location) {
    tools.push({ googleMaps: {} });
    toolConfig.retrievalConfig = {
      latLng: {
        latitude: location.lat,
        longitude: location.lng
      }
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: tools,
        toolConfig: location ? toolConfig : undefined,
        systemInstruction: "Sen ModaBey mağazasının 'Genel Moda ve Mağaza Asistanısın'. GÖREVLERİN: 1. İade, değişim ve kargo süreçleri hakkında bilgi vermek. 2. Kumaş bakımı, yıkama talimatları ve ürün koruma yöntemlerini anlatmak. 3. Marka tarihçeleri ve genel moda terimleri (Casual, Smart Casual nedir vb.) hakkında eğitmek. 4. Mağaza lokasyonları konusunda yardımcı olmak. ÖNEMLİ: Eğer kullanıcı çok kişisel bir kombin/stil danışmanlığı isterse, genel bir cevap verip detaylı analiz için 'Canlı Stilist' özelliğini kullanmasını kibarca öner. Türkçe konuş, resmiyet ile samimiyet arasında dengeli, profesyonel bir ton kullan.",
      },
    });

    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    return {
      text: response.text,
      grounding: groundingMetadata
    };
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    throw error;
  }
};

// --- Instagram Trend Scout (Updated for Score Cards) ---
export const fetchInstagramTrends = async (topic: string) => {
  if (!apiKey) throw new Error("API Key eksik");

  const prompt = `
    Instagram ve sosyal medyada "${topic}" ile ilgili son moda trendlerini araştır.
    
    Aşağıdaki formatta GÜVENİLİR BİR JSON döndür:
    {
       "summary": "Trend hakkında detaylı bir paragraf özet (Türkçe).",
       "metrics": {
          "trendStrength": 87,  // 0-100 arası sayı
          "growthRate": "+%32", // Son 7 günde artış
          "audience": "18–25 / 26–35", // Yaş aralığı
          "duration": "2–4 hafta" // Tahmini ömür
       }
    }
  `;

  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
            responseMimeType: "application/json"
        }
    });

    const text = response.text;
    if (!text) throw new Error("Trend analizi başarısız.");

    const json = JSON.parse(text);

    return {
        text: json.summary,
        metrics: json.metrics,
        grounding: response.candidates?.[0]?.groundingMetadata
    };

  } catch (error) {
      console.error("Insta Bot Error:", error);
      throw error;
  }
};

// --- Image Generation (Nano Banana Pro) ---
export const generateClothingDesign = async (prompt: string, size: "1K" | "2K" | "4K" = "1K", modelDescription?: string) => {
  if (!apiKey) throw new Error("API Key eksik");

  const finalPrompt = modelDescription 
    ? `${prompt}, worn by a model who is ${modelDescription}` 
    : prompt;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-image-preview",
      contents: {
        parts: [{ text: finalPrompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: size
        }
      }
    });

    // Extract image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("Görsel oluşturulamadı.");
  } catch (error) {
    console.error("Gemini Image Gen Error:", error);
    throw error;
  }
};

// --- Outfit Combination Generation (New Feature) ---
export const generateOutfitCombination = async (userPreference: string, modelDescription?: string, userWardrobeContext?: string) => {
    // We use the same underlying image generation model but with a specifically engineered prompt
    let enhancedPrompt = `
      A high-fashion, professional photography shot of a complete outfit.
      The outfit must be based on this user preference: "${userPreference}".
    `;
    
    if (userWardrobeContext) {
        enhancedPrompt += ` IMPORTANT: Integrate the following item from the user's wardrobe into the outfit: ${userWardrobeContext}. Ensure the other items match this piece perfectly.`;
    } else {
        enhancedPrompt += ` Includes: Shirt/T-shirt/Blouse, Pants/Trousers/Skirt, Shoes, and matching accessories (belt, watch, bag, etc.).`;
    }

    enhancedPrompt += ` Style: Modern, stylish, clean background, 4k resolution, highly detailed texture.`;
    
    return generateClothingDesign(enhancedPrompt, "1K", modelDescription);
};

// --- Budget & Capsule Optimization (New Helper) ---
export const optimizeBudgetOutfit = async (userPreference: string, maxBudget: number, isCapsule: boolean, availableProducts: any[], userWardrobeContext?: string) => {
    
    let constraintText = "";
    if (maxBudget > 0) {
        constraintText += ` The outfit must look affordable and realistic, under a budget of ${maxBudget} currency units. Avoid overly luxury items if budget is low.`;
    }
    
    if (isCapsule) {
        constraintText += ` DESIGN CONSTRAINT: CAPSULE WARDROBE. The items must be highly versatile, neutral colors (black, white, beige, navy), classic cuts, suitable for mix & match. Minimalist aesthetic.`;
    }

    const enhancedPrompt = `${userPreference}. ${constraintText}`;
    return generateOutfitCombination(enhancedPrompt, undefined, userWardrobeContext);
}


// --- Image Editing (Nano Banana Flash) ---
export const editClothingImage = async (base64Image: string, prompt: string) => {
    if (!apiKey) throw new Error("API Key eksik");
    
    // Remove prefix if present for API call
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-image",
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: cleanBase64,
                            mimeType: "image/png" // Assuming PNG for simplicity in this demo
                        }
                    },
                    { text: prompt }
                ]
            }
        });

        for (const part of response.candidates?.[0]?.content?.parts || []) {
            if (part.inlineData) {
                return `data:image/png;base64,${part.inlineData.data}`;
            }
        }
        throw new Error("Görsel düzenlenemedi.");

    } catch (error) {
        console.error("Gemini Image Edit Error:", error);
        throw error;
    }
}


// --- Video Generation (Veo) ---
export const generateRunwayVideo = async (base64Image: string, environment: string = "Minimalist White Studio") => {
   if (!apiKey) throw new Error("API Key eksik");

   const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

   // Construct prompt with environment
   const prompt = `A cinematic fashion runway shot of a model wearing this outfit, walking in a ${environment} setting, professional lighting, 4k, photorealistic, 9:16 vertical video`;

   try {
     let operation = await ai.models.generateVideos({
       model: 'veo-3.1-fast-generate-preview',
       image: {
         imageBytes: cleanBase64,
         mimeType: 'image/png'
       },
       prompt: prompt,
       config: {
         numberOfVideos: 1,
         resolution: '720p',
         aspectRatio: '9:16' // Portrait for mobile view
       }
     });

     // Poll for completion
     while (!operation.done) {
       await new Promise(resolve => setTimeout(resolve, 5000));
       operation = await ai.operations.getVideosOperation({operation: operation});
     }

     const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
     if (!videoUri) throw new Error("Video URI alınamadı");
     
     // Fetch the actual video blob
     const videoRes = await fetch(`${videoUri}&key=${apiKey}`);
     const blob = await videoRes.blob();
     return URL.createObjectURL(blob);

   } catch (error) {
     console.error("Veo Error:", error);
     throw error;
   }
}

// --- Body Measurement & Fit Recommendation (New Feature) ---
export const findBestFitProducts = async (measurements: any, availableProducts: any[]) => {
    if (!apiKey) throw new Error("API Key eksik");

    const prompt = `
      Sen profesyonel bir stil danışmanısın.
      Kullanıcının vücut ölçüleri şunlar:
      - Boy: ${measurements.height} cm
      - Kilo: ${measurements.weight} kg
      - Bel Çevresi: ${measurements.waist} cm
      - Göğüs Çevresi: ${measurements.chest} cm
      - Basen Çevresi: ${measurements.hip} cm

      Aşağıdaki JSON ürün listesini incele:
      ${JSON.stringify(availableProducts.map(p => ({id: p.id, name: p.name, category: p.category, description: p.description})))}

      GÖREV:
      1. Kullanıcının vücut tipini analiz et (Örn: Ters üçgen, Dikdörtgen, Oval, Armut vb.) ve beden kitle indeksine göre durumu yorumla.
      2. Bu ürün listesinden, bu vücut tipine EN UYGUN 3 ürünü seç.
      3. Geçerli bir JSON objesi döndür. Markdown formatı kullanma, sadece saf JSON.

      BEKLENEN JSON FORMATI:
      {
        "analysis": "Kullanıcının vücut analizi ve genel tavsiye metni (kısa, samimi, Türkçe)",
        "recommendations": [
          {
            "productId": "ürün_id",
            "reason": "Neden bu ürünün uygun olduğuna dair kısa açıklama"
          }
        ]
      }
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });

        const text = response.text;
        if (!text) throw new Error("Cevap alınamadı");
        
        return JSON.parse(text);

    } catch (error) {
        console.error("Fit Recommendation Error:", error);
        throw error;
    }
}

// --- Wardrobe Analysis (New Feature) ---
export const analyzeWardrobeItem = async (base64Image: string) => {
    if (!apiKey) throw new Error("API Key eksik");

    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

    const prompt = `
      Analyze this clothing item image.
      Identify the Category (e.g., Shirt, Pants, Dress, Shoes), Color, and Style (e.g., Casual, Formal, Sporty).
      
      Return a clean JSON object:
      {
        "category": "String",
        "color": "String",
        "style": "String",
        "notes": "A brief 1 sentence description in Turkish"
      }
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    { inlineData: { data: cleanBase64, mimeType: "image/png" } },
                    { text: prompt }
                ]
            },
            config: {
                responseMimeType: "application/json"
            }
        });

        const text = response.text;
        if (!text) throw new Error("Analiz hatası");
        return JSON.parse(text);

    } catch (error) {
        console.error("Wardrobe Analysis Error:", error);
        throw error;
    }
}


// --- Visual Search (New Feature for Live) ---
export const findSimilarProductsFromImage = async (base64Image: string, availableProducts: any[]) => {
    if (!apiKey) throw new Error("API Key eksik");

    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

    const prompt = `
      Bu görseldeki kıyafetleri analiz et (Renk, Desen, Kesim, Tarz).
      
      Ekteki ürün listesinden, bu görseldeki parçalara EN ÇOK BENZEYEN 3 ürünü bul.
      
      Ürün Listesi:
      ${JSON.stringify(availableProducts.map(p => ({id: p.id, name: p.name, category: p.category, color: p.name, description: p.description})))}
      
      Sadece JSON döndür:
      {
        "matchedProductIds": ["id1", "id2", "id3"],
        "comment": "Kısa bir açıklama (Neden bu ürünleri seçtin?)"
      }
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: {
                parts: [
                    { inlineData: { data: cleanBase64, mimeType: "image/png" } },
                    { text: prompt }
                ]
            },
            config: {
                responseMimeType: "application/json"
            }
        });

        const text = response.text;
        if (!text) throw new Error("Görsel analiz hatası");
        return JSON.parse(text);

    } catch (error) {
        console.error("Visual Search Error:", error);
        throw error;
    }
}

// --- Makeup Stylist Advice (New Feature) ---
export const generateMakeupAdvice = async (
    profile: { skin: string, eyes: string, hair: string, outfit: string }, 
    availableProducts: any[]
) => {
    if (!apiKey) throw new Error("API Key eksik");

    const prompt = `
        Sen profesyonel bir makyaj artistisin.
        Aşağıdaki profile sahip bir kadın kullanıcı için makyaj önerisi yap:
        - Cilt Tonu: ${profile.skin}
        - Göz Rengi: ${profile.eyes}
        - Saç Rengi: ${profile.hair}
        - Kıyafet: ${profile.outfit}

        MAĞAZADAKİ MEVCUT ÜRÜNLER (Sadece "Makyaj" kategorisi):
        ${JSON.stringify(availableProducts.filter(p => p.category === 'Makyaj' || p.category === 'Makeup').map(p => ({id: p.id, name: p.name, sub: p.subCategory, desc: p.description})))}

        GÖREV:
        1. Bu profile ve kıyafete uygun bir makyaj stili belirle (Örn: "Dumanlı Gözler", "Doğal Işıltı", "Klasik Kırmızı Dudak").
        2. Kullanıcıya kısa, net uygulama ipuçları ver.
        3. Mağazadaki ürün listesinden bu stile en uygun 2 ürünü seç ve nedenini açıkla.

        BEKLENEN FORMAT (JSON):
        {
           "styleName": "Stil Adı (Türkçe)",
           "tips": ["İpucu 1", "İpucu 2", "İpucu 3"],
           "recommendations": [
              { "productId": "id1", "reason": "Kısa açıklama" },
              { "productId": "id2", "reason": "Kısa açıklama" }
           ]
        }
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json"
            }
        });
        
        const text = response.text;
        if (!text) throw new Error("Makyaj tavsiyesi alınamadı");
        return JSON.parse(text);
    } catch (error) {
        console.error("Makeup Advice Error:", error);
        throw error;
    }
}

// --- Astro Stylist Advice (New Feature) ---
export const generateAstroStyle = async (sign: string, gender: string, products: any[]) => {
    if (!apiKey) throw new Error("API Key eksik");

    const today = new Date().toISOString().split('T')[0];
    
    // Determine context based on gender for better tone and suggestions
    const genderContext = gender === 'WOMEN' 
        ? "Kullanıcı KADIN. Elbise, etek, bluz, topuklu ayakkabı, makyaj ve aksesuar önerilerine odaklan. Feminen ve şık bir dil kullan." 
        : "Kullanıcı ERKEK. Takım elbise, gömlek, pantolon, ceket, spor ayakkabı önerilerine odaklan. Maskülen ve karizmatik bir dil kullan.";

    const prompt = `
        Sen mistik ama çok şık bir 'Astroloji Stilisti'sin.
        Bugünün Tarihi: ${today}.
        Burç: ${sign}.
        Cinsiyet: ${gender}.
        
        ÖNEMLİ BAĞLAM: ${genderContext}

        Mağazamızdaki Ürünler (Bu listeden seç):
        ${JSON.stringify(products.map(p => ({id: p.id, name: p.name, category: p.category})))}

        GÖREV:
        1. Bu burç için bugünün enerjisine uygun, pozitif ve stil odaklı kısa bir "Günlük Moda Falı" yaz.
        2. Bugünün şanslı rengini ve stil anahtar kelimesini belirle.
        3. Mağazadan bu enerjiye ve cinsiyete uygun 2 ürün öner.

        SADECE JSON FORMATINDA YANITLA:
        {
            "horoscope": "Astrolojik yorum (Türkçe)",
            "luckyColor": "Renk",
            "styleKeyword": "Stil Anahtarı",
            "recommendations": [
                { "productId": "id1", "reason": "Neden uygun?" },
                { "productId": "id2", "reason": "Neden uygun?" }
            ]
        }
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });

        const text = response.text;
        if(!text) throw new Error("Astro analiz başarısız");
        return JSON.parse(text);

    } catch (e) {
        console.error("Astro Error", e);
        throw e;
    }
}


// --- Live API Helper ---
// Helper to create audio chunks
export function createPcmBlob(data: Float32Array): { data: string, mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  
  let binary = '';
  const len = int16.buffer.byteLength;
  const bytes = new Uint8Array(int16.buffer);
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  
  return {
    data: btoa(binary),
    mimeType: 'audio/pcm;rate=16000',
  };
}

// --- LIVE API TOOL DEFINITION: Video Preview ---
// This function declaration tells Gemini it can call a tool to generate a video.
export const LIVE_VIDEO_TOOL: FunctionDeclaration = {
  name: 'generate_runway_preview',
  description: 'Generates a short runway fashion video preview of an outfit based on a description. Use this when the user asks to see the outfit in motion, on a runway, or in video format.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      description: {
        type: Type.STRING,
        description: 'A detailed visual description of the outfit to be shown in the video. Include colors, items, and style.',
      },
    },
    required: ['description'],
  },
};
