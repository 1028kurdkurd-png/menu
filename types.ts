
export type Language = 'ku' | 'ar' | 'fa' | 'en';
export type SectType = 'sweets' | 'main';

export interface TranslationStrings {
  restaurantName: string;
  address: string;
  phone: string;
  search: string;
  myOrder: string;
  total: string;
  showOrder: string;
  back: string;
  addToCart: string;
  currency: string;
  noItems: string;
  adminLogin: string;
  passwordPlaceholder: string;
  loginButton: string;
  logoutButton: string;
  addItem: string;
  save: string;
  edit: string;
  delete: string;
  itemName: string;
  itemPrice: string;
  itemImage: string;
  selectCategory: string;
  sects: {
    sweets: string;
    main: string;
  };
  categories: {
    [_k: string]: string;
  };
}

export interface MenuItem {
  id: number;
  categoryId: string;
  price: number;
  image: string;
  emoji?: string;
  calories?: number;
  macros?: {
    protein: number;
    fat: number;
    carbs: number;
  };
  translations: Record<Language, { name: string; description?: string; ingredients?: string }>;
}

export interface Section {
  id: string;
  image: string;
  emoji?: string;
  translations: Record<Language, string>;
}

export interface Category {
  id: string;
  sectionId: string;
  image: string;
  emoji?: string;
  translations: Record<Language, string>;
  isActive?: boolean;
}

export interface CartItem {
  id: number;
  quantity: number;
}
