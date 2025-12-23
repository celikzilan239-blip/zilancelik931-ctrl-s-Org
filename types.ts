

export interface Product {
  id: string;
  name: string;
  category: CategoryType;
  subCategory?: string;
  gender: 'MEN' | 'WOMEN'; // New Field
  price: number;
  stock: number; // New Field: Stock tracking
  image: string;
  rating: number;
  reviews: number;
  description: string;
  // Technical Details
  material: string; 
  techSpec: string; 
  care: string;     
}

export type Language = 'TR' | 'EN' | 'DE' | 'FR' | 'ES';
export type Season = 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';
export type Gender = 'MEN' | 'WOMEN'; // New Type
export type UserLevel = 'BRONZE' | 'SILVER' | 'GOLD'; // New Type

export type ZodiacSign = 'Aries' | 'Taurus' | 'Gemini' | 'Cancer' | 'Leo' | 'Virgo' | 'Libra' | 'Scorpio' | 'Sagittarius' | 'Capricorn' | 'Aquarius' | 'Pisces';

export interface CalendarEvent {
  id: string;
  day: string; 
  title: string; 
  suggestion?: string; 
  isAnalyzed?: boolean;
}

export interface WardrobeItem {
    id: string;
    image: string; // Base64 or URL
    category: string;
    color: string;
    style: string;
    notes?: string;
}

export interface GamificationTask {
    id: string;
    description: Record<Language, string>;
    targetCount: number;
    currentCount: number;
    actionType: 'FAVORITE' | 'ADD_TO_CART';
    rewardType: 'COUPON_AMOUNT' | 'DISCOUNT_PERCENT';
    rewardValue: number;
    xpReward: number;
    isCompleted: boolean;
}

export interface QuestChallenge {
    id: string;
    title: string;
    description: string;
    difficulty: 'EASY' | 'MEDIUM' | 'HARD';
    xp: number;
    status: 'PENDING' | 'ACCEPTED' | 'COMPLETED';
}

export interface Badge {
    id: string;
    icon: any;
    label: Record<Language, string>;
    description: Record<Language, string>;
    isUnlocked: boolean;
}

export interface Order {
    id: string;
    date: string;
    total: number;
    status: 'DELIVERED' | 'SHIPPED' | 'PROCESSING';
    items: string[];
}

export interface AppNotification {
    id: string;
    title: Record<Language, string>;
    message: Record<Language, string>;
    type: 'SYSTEM' | 'PROMO' | 'ORDER' | 'GAME';
    date: string;
    read: boolean;
}

export enum CategoryType {
  // Unisex / Generic
  SHIRT = 'Gömlek',
  PANTS = 'Pantolon',
  SHOES = 'Ayakkabı',
  TSHIRT = 'Tişört',
  COAT = 'Mont',
  SWEATER = 'Kazak',
  GLASSES = 'Gözlük',
  ACCESSORY = 'Aksesuar',
  PERFUME = 'Parfüm',
  SPORT = 'Spor Giyim',
  
  // Men Specific
  SUIT = 'Ofis Giyim',

  // Women Specific
  DRESS = 'Elbise',
  SKIRT = 'Etek',
  BLOUSE = 'Bluz',
  HEELS = 'Topuklu',
  MAKEUP = 'Makyaj', // New Category
  BAG = 'Çanta'
}

export enum SubCategoryType {
  WALLET = 'Cüzdan',
  BELT = 'Kemer',
  SOCKS = 'Çorap',
  // Women Sub
  LIPSTICK = 'Ruj',
  MASCARA = 'Maskara',
  FOUNDATION = 'Fondöten'
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Review {
  id: string;
  user: string;
  comment: string;
  rating: number;
  date: string;
}

export interface ShippingOption {
  id: string;
  name: string;
  price: number;
  estimatedDays: string;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  comment: string;
  rating: number;
  avatar: string;
  gender: Gender; // Added Gender field
}

export interface Stat {
  label: string;
  value: string;
  icon: any;
}

export interface PersonalizedTrend {
  id: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  image: string;
  reason: Record<Language, string>; 
  tags: string[];
  gender: Gender; // Trends are gender specific now
}

export interface StyleArchiveItem {
    id: string;
    date: string;
    type: 'DESIGN' | 'PURCHASE' | 'SAVED_TREND';
    title: string;
    image?: string;
    aiNote: Record<Language, string>;
}

export interface EvolutionProduct extends Product {
    matchReason: Record<Language, string>;
    matchScore: number; 
    refImage?: string; 
}