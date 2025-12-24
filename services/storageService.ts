import { supabase } from './supabase';

export const STORAGE_KEYS = {
  USER: 'modabey_user_v1',
  CART: 'modabey_cart_v1',
  FAVORITES: 'modabey_favorites_v1',
  WARDROBE: 'modabey_wardrobe_v1',
  CALENDAR: 'modabey_calendar_v1',
  TASKS: 'modabey_tasks_v1',
  CHAT: 'modabey_chat_v1'
};

export const save = async (key: string, data: any) => {
  if (typeof window !== 'undefined') {
      try {
        // Local save
        localStorage.setItem(key, JSON.stringify(data));
        
        // Cloud Sync (Optional/Background)
        // Note: This requires relevant tables (profiles, carts, etc.) to exist in Supabase
        syncToCloud(key, data);
      } catch (e) {
        console.error('Veritabanı kayıt hatası:', e);
      }
  }
};

const syncToCloud = async (key: string, data: any) => {
    const userId = load(STORAGE_KEYS.USER, null)?.id;
    if (!userId) return;

    try {
        // Map storage keys to Supabase tables
        const tableMap: Record<string, string> = {
            [STORAGE_KEYS.USER]: 'profiles',
            [STORAGE_KEYS.CART]: 'carts',
            [STORAGE_KEYS.FAVORITES]: 'favorites',
            [STORAGE_KEYS.WARDROBE]: 'wardrobes'
        };

        const tableName = tableMap[key];
        if (tableName) {
            await supabase.from(tableName).upsert({ id: userId, data: data, updated_at: new Date() });
        }
    } catch (e) {
        // Silently fail cloud sync if table doesn't exist yet
    }
};

export const load = (key: string, defaultValue: any) => {
  if (typeof window !== 'undefined') {
      try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : defaultValue;
      } catch (e) {
        console.error('Veritabanı okuma hatası:', e);
        return defaultValue;
      }
  }
  return defaultValue;
};

export const clear = (key: string) => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem(key);
    }
}