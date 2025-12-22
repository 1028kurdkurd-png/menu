
import { MenuItem, Category, TranslationStrings, Language } from './types';

export const TRANSLATIONS: Record<Language, TranslationStrings> = {
  ku: {
    restaurantName: "مازن بۆ کیتۆ",
    address: "شەقامی شۆڕش، هەولێر",
    phone: "07500997000",
    search: "بگەڕێ بۆ خواردنی تەندروست...",
    myOrder: "داواکارییەکانم:",
    total: "کۆی گشتی:",
    showOrder: "سەبەتەی کڕین",
    back: "گەڕانەوە",
    addToCart: "زیادکردن",
    currency: "د.ع",
    noItems: "هیچ کاڵایەک نەدۆزرایەوە",
    adminLogin: "چوونەژوورەوەی بەڕێوبەر",
    passwordPlaceholder: "پاسۆرد بنووسە...",
    loginButton: "چوونەژوورەوە",
    logoutButton: "چوونە دەرەوە",
    addItem: "زیادکردنی خواردن",
    save: "پاشکەوتکردن",
    edit: "دەستکاری",
    delete: "سڕینەوە",
    itemName: "ناوی خواردن",
    itemPrice: "نرخ",
    itemImage: "لینکی وێنە",
    selectCategory: "بەش هەڵبژێرە",
    sects: {
      sweets: "شیرینی",
      main: "سەرەکی"
    },
    categories: {}
  },
  ar: {
    restaurantName: "مازن للكيتو",
    address: "شارع شورش، أربيل",
    phone: "07500997000",
    search: "ابحث عن طعام صحي...",
    myOrder: "طلبي:",
    total: "المجموع:",
    showOrder: "عرض السلة",
    back: "رجوع",
    addToCart: "إضافة",
    currency: "د.ع",
    noItems: "لم يتم العثور على سلع",
    adminLogin: "دخول المسؤول",
    passwordPlaceholder: "أدخل كلمة المرور...",
    loginButton: "تسجيل الدخول",
    logoutButton: "تسجيل الخروج",
    addItem: "إضافة طعام",
    save: "حفظ",
    edit: "تعديل",
    delete: "حذف",
    itemName: "اسم الطعام",
    itemPrice: "السعر",
    itemImage: "رابط الصورة",
    selectCategory: "اختر القسم",
    sects: {
      sweets: "حلويات",
      main: "رئيسي"
    },
    categories: {}
  },
  fa: {
    restaurantName: "مازن برای کیتو",
    address: "خیابان شورش، اربیل",
    phone: "07500997000",
    search: "جستجوی غذای سالم...",
    myOrder: "سفارش من:",
    total: "مجموع:",
    showOrder: "نمایش سبد خرید",
    back: "بازگشت",
    addToCart: "افزودن",
    currency: "د.ع",
    noItems: "موردی یافت نشد",
    adminLogin: "ورود مدیر",
    passwordPlaceholder: "رمز عبور را وارد کنید...",
    loginButton: "ورود",
    logoutButton: "خروج",
    addItem: "افزودن غذا",
    save: "ذخیره",
    edit: "ویرایش",
    delete: "حذف",
    itemName: "نام غذا",
    itemPrice: "قیمت",
    itemImage: "لینک تصویر",
    selectCategory: "انتخاب دسته",
    sects: {
      sweets: "شیرینی",
      main: "اصلی"
    },
    categories: {}
  },
  en: {
    restaurantName: "Mazin For Keto",
    address: "Shorsh Street, Erbil",
    phone: "07500997000",
    search: "Search healthy food...",
    myOrder: "MY ORDER:",
    total: "Total:",
    showOrder: "View Cart",
    back: "Back",
    addToCart: "Add",
    currency: "IQD",
    noItems: "No items found",
    adminLogin: "Admin Login",
    passwordPlaceholder: "Enter password...",
    loginButton: "Login",
    logoutButton: "Logout",
    addItem: "Add Item",
    save: "Save",
    edit: "Edit",
    delete: "Delete",
    itemName: "Item Name",
    itemPrice: "Price",
    itemImage: "Image Link",
    selectCategory: "Select Category",
    sects: {
      sweets: "Sweets",
      main: "Main"
    },
    categories: {}
  }
};

export const INITIAL_SECTIONS: import('./types').Section[] = [
  { id: 'main', image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&q=80&w=800', translations: { ku: 'سەرەکی', ar: 'رئيسي', fa: 'اصلی', en: 'Main' } },
  { id: 'sweets', image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&q=80&w=800', translations: { ku: 'شیرینی', ar: 'حلويات', fa: 'شیرینی', en: 'Sweets' } }
];

export const CATEGORIES: Category[] = [
  // Sweets Sect
  { id: 'drinks', sectionId: 'sweets', image: 'https://images.unsplash.com/photo-1544145945-f904253d0c7b?auto=format&fit=crop&q=80&w=800', translations: { ku: 'خواردنەوەکان', ar: 'مشروبات', fa: 'نوشیدنی‌ها', en: 'DRINKS' } },
  { id: 'sweets', sectionId: 'sweets', image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&q=80&w=800', translations: { ku: 'شیرینیەکانی کیتۆ', ar: 'حلويات كيتو', fa: 'شیرینی کیتو', en: 'KETO SWEETS' } },
  { id: 'ice_cream', sectionId: 'sweets', image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&q=80&w=800', translations: { ku: 'ئایسکرێمی کیتۆ', ar: 'آيس كريم كيتو', fa: 'بستنی کیتو', en: 'KETO ICE CREAM' } },

  // Main Sect
  { id: 'soup', sectionId: 'main', image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&q=80&w=800', translations: { ku: 'شۆربا', ar: 'شوربة', fa: 'سوپ', en: 'SOUP' } },
  { id: 'salads', sectionId: 'main', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800', translations: { ku: 'زەڵاتەکان', ar: 'سلطات', fa: 'سالاد', en: 'SALADS' } },
  { id: 'main_dishes', sectionId: 'main', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&q=80&w=800', translations: { ku: 'ژەمە سەرەکیەکان', ar: 'وجبات رئيسية', fa: 'غذاهای اصلی', en: 'MAIN DISHES' } },
  { id: 'burger', sectionId: 'main', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800', translations: { ku: 'بەرگری کیتۆ', ar: 'برجر كيتو', fa: 'برگر کیتو', en: 'KETO BURGER' } },
  { id: 'pizza', sectionId: 'main', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=800', translations: { ku: 'پیزای بادەم', ar: 'بيتزا اللوز', fa: 'پیتزا بادام', en: 'ALMOND PIZZA' } },
  { id: 'grilled', sectionId: 'main', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=800', translations: { ku: 'برژاوەکان', ar: 'مشويات', fa: 'کبابی', en: 'GRILLED' } }
];

export const INITIAL_MENU_ITEMS: MenuItem[] = [
  // Drinks
  {
    id: 1, categoryId: 'drinks', price: 4500, image: 'https://images.unsplash.com/photo-1544145945-f904253d0c7b?auto=format&fit=crop&q=80&w=800',
    translations: { ku: { name: 'قاوەی بولێت پڕۆف (کیتۆ)' }, ar: { name: 'قهوة بوليت بروف' }, fa: { name: 'قهوه بولت پروف' }, en: { name: 'Bulletproof Coffee' } }
  },
  {
    id: 2, categoryId: 'drinks', price: 3000, image: 'https://images.unsplash.com/photo-1513558161293-cdaf76589fdc?auto=format&fit=crop&q=80&w=800',
    translations: { ku: { name: 'لیمۆنادی تازە بە ستیڤیا' }, ar: { name: 'ليموناضة بالستيفيا' }, fa: { name: 'لموناد با استویا' }, en: { name: 'Fresh Lemonade with Stevia' } }
  },

  // Sweets
  {
    id: 3, categoryId: 'sweets', price: 6500, image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&q=80&w=800',
    translations: { ku: { name: 'چیزکەیکی بێری کیتۆ' }, ar: { name: 'تشيز كيك كيتو' }, fa: { name: 'چیزکیک کیتو' }, en: { name: 'Keto Berry Cheesecake' } }
  },
  {
    id: 4, categoryId: 'sweets', price: 5000, image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&q=80&w=800',
    translations: { ku: { name: 'بڕاونیس بە ئاردی بادەم' }, ar: { name: 'براونيز بدقيق اللوز' }, fa: { name: 'براونیز با آرد بادام' }, en: { name: 'Almond Flour Brownies' } }
  },

  // Ice Cream
  {
    id: 5, categoryId: 'ice_cream', price: 4000, image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?auto=format&fit=crop&q=80&w=800',
    translations: { ku: { name: 'ئایسکرێمی ڤانیلای کیتۆ' }, ar: { name: 'آيس كريم فانيليا كيتو' }, fa: { name: 'بستنی وانیلی کیتو' }, en: { name: 'Keto Vanilla Ice Cream' } }
  },
  {
    id: 6, categoryId: 'ice_cream', price: 4500, image: 'https://images.unsplash.com/photo-1472555950005-7da41ece7fbe?auto=format&fit=crop&q=80&w=800',
    translations: { ku: { name: 'ئایسکرێمی شوکولاتەی تۆخ' }, ar: { name: 'آيس كريم شوكولاتة داكنة' }, fa: { name: 'بستنی شکلات تلخ' }, en: { name: 'Dark Chocolate Ice Cream' } }
  },

  // Main Dishes
  {
    id: 7, categoryId: 'main_dishes', price: 15000, image: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&q=80&w=800',
    translations: { ku: { name: 'سەلەمۆنی برژاو لەگەڵ سەوزە' }, ar: { name: 'سلمون مشوي مع خضار' }, fa: { name: 'سلمون کبابی با سبزیجات' }, en: { name: 'Grilled Salmon with Veggies' } }
  },
  {
    id: 8, categoryId: 'burger', price: 9500, image: 'https://images.unsplash.com/photo-1550317144-b3adb1525e2e?auto=format&fit=crop&q=80&w=800',
    translations: { ku: { name: 'بەرگری کیتۆ (بە کاهوو)' }, ar: { name: 'برجر كيتو بالخس' }, fa: { name: 'برگر کیتو با کاهو' }, en: { name: 'Keto Burger (Lettuce Wrap)' } }
  },
  {
    id: 9, categoryId: 'pizza', price: 12000, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=800',
    translations: { ku: { name: 'پیزای بادەم و مارگاریتا' }, ar: { name: 'بيتزا اللوز مارغريتا' }, fa: { name: 'پیتزا بادام مارگاریتا' }, en: { name: 'Almond Crust Margherita' } }
  },
  {
    id: 10, categoryId: 'grilled', price: 14000, image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=800',
    translations: { ku: { name: 'شیش تاووقی کیتۆ' }, ar: { name: 'شيش طاووق كيتو' }, fa: { name: 'جوجه کباب کیتو' }, en: { name: 'Keto Shish Taouk' } }
  },
  {
    id: 11, categoryId: 'salads', price: 6000, image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80&w=800',
    translations: { ku: { name: 'زەڵاتەی ئەڤۆکادۆ و سپیناخ' }, ar: { name: 'سلطة أفوكادو وسبانخ' }, fa: { name: 'سالاد آووکادو و اسفناج' }, en: { name: 'Avocado Spinach Salad' } }
  }
];
