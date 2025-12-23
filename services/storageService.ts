
export const STORAGE_KEYS = {
  USER: 'modabey_user_v1',
  CART: 'modabey_cart_v1',
  FAVORITES: 'modabey_favorites_v1',
  WARDROBE: 'modabey_wardrobe_v1',
  CALENDAR: 'modabey_calendar_v1',
  TASKS: 'modabey_tasks_v1',
  CHAT: 'modabey_chat_v1'
};

export const save = (key: string, data: any) => {
  if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(key, JSON.stringify(data));
      } catch (e) {
        console.error('Veritabanı kayıt hatası:', e);
      }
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
