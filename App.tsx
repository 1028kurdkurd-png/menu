import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Search, MapPin, Phone, ArrowLeft, Plus, Minus, LogOut, ShoppingBag, ChevronDown, WifiOff, Star, Flame, Leaf } from 'lucide-react';
import { Language, CartItem, MenuItem, Category, Section } from './types';
import { TRANSLATIONS, CATEGORIES, INITIAL_MENU_ITEMS, INITIAL_SECTIONS } from './constants';

// Admin Components
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './components/admin/AdminDashboard';
import ItemWizard from './components/admin/ItemWizard';
import ItemsList from './components/admin/ItemsList';
import AdminSections from './components/admin/AdminSections';
import { CategoryManager, SettingsManager } from './components/admin/Managers';
import MediaLibrary from './components/admin/MediaLibrary';
import { AdminView } from './components/admin/AdminLayout';

const App: React.FC = () => {
  // --- CORE STATE ---
  const [lang, setLang] = useState<Language>('ku');
  const [activeSectionId, setActiveSectionId] = useState<string>('main');
  const [view, setView] = useState<'home' | 'items' | 'cart' | 'admin_login' | 'admin_dashboard'>('home');
  const [adminView, setAdminView] = useState<AdminView>('admin_home');

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [adminSelectedSectionId, setAdminSelectedSectionId] = useState<string | null>(null);
  const [adminSelectedCategoryId, setAdminSelectedCategoryId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLogoZoomed, setIsLogoZoomed] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [password, setPassword] = useState('');
  const [, setIsAdmin] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // --- DATA STATE (PERSISTED) ---
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    const saved = localStorage.getItem('mazin_menu_items');
    return saved ? JSON.parse(saved) : INITIAL_MENU_ITEMS;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('mazin_categories');
    return saved ? JSON.parse(saved) : CATEGORIES;
  });

  const [sections, setSections] = useState<Section[]>(() => {
    const saved = localStorage.getItem('mazin_sections');
    return saved ? JSON.parse(saved) : INITIAL_SECTIONS;
  });

  const [appSettings, setAppSettings] = useState<Record<string, any>>(() => {
    const saved = localStorage.getItem('mazin_app_settings');
    return saved ? JSON.parse(saved) : {};
  });

  // --- EFFECT: DATA MIGRATION (Fix missing sections) ---
  useEffect(() => {
    setCategories(prev => {
      let changed = false;
      const migrated = prev.map(c => {
        // Migration: sect -> sectionId
        if ((c as any).sect && !c.sectionId) {
          changed = true;
          return { ...c, sectionId: (c as any).sect }; // 'main' or 'sweets' usually match
        }
        return c;
      });
      return changed ? migrated : prev;
    });
  }, []);

  // --- EFFECT: PERSISTENCE ---
  useEffect(() => { localStorage.setItem('mazin_menu_items', JSON.stringify(menuItems)); }, [menuItems]);
  useEffect(() => { localStorage.setItem('mazin_categories', JSON.stringify(categories)); }, [categories]);
  useEffect(() => { localStorage.setItem('mazin_sections', JSON.stringify(sections)); }, [sections]);
  useEffect(() => { localStorage.setItem('mazin_app_settings', JSON.stringify(appSettings)); }, [appSettings]);

  // --- EFFECT: URL CHECK (ADMIN) ---
  useEffect(() => {
    const checkUrl = () => {
      const url = window.location.href;
      if (url.endsWith('admin2001') || url.endsWith('admin2001/')) {
        setView('admin_login');
        window.history.replaceState({}, '', window.location.pathname.replace(/\/admin2001\/?$/, ''));
      }
    };
    checkUrl();
  }, []);

  // --- ACTIONS ---
  const handleAdminLogin = () => {
    const expected = (import.meta as any).env?.VITE_ADMIN_PASSWORD || 'SAFINketo55@';
    if (password === expected) {
      setIsAdmin(true);
      setView('admin_dashboard');
    } else {
      alert('پاسۆرد هەڵەیە!');
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setView('home');
    setPassword('');
  };

  const updateItem = (id: number, patch: Partial<MenuItem>) => {
    setMenuItems(prev => prev.map(i => i.id === id ? { ...i, ...patch } : i));
  };

  const addItem = (item: MenuItem) => {
    setMenuItems(prev => [...prev, item]);
    alert('خواردن زیادکرا');
    setAdminView('admin_items'); // Go to list after adding
  };

  const deleteItem = (id: number) => {
    setMenuItems(prev => prev.filter(i => i.id !== id));
  };


  const handleLogoClick = () => {
    setIsLogoZoomed(true);
    setTimeout(() => setIsLogoZoomed(false), 1000);
  };

  // --- HELPERS ---
  const baseUrl = (import.meta as any).env?.BASE_URL || '/';
  const logoPath = `${baseUrl}mazinlogo.jpeg`.replace('//', '/');

  const baseT = TRANSLATIONS[lang];
  const t = { ...baseT, ...(appSettings[lang] || {}) } as typeof baseT;
  const isRtl = lang !== 'en';

  const filteredCategories = useMemo(() => categories.filter(c => c.sectionId === activeSectionId && c.isActive !== false), [activeSectionId, categories]);
  const currentCategory = useMemo(() => categories.find(c => c.id === selectedCategoryId), [selectedCategoryId, categories]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return menuItems.filter(item => {
      const matchesCategory = selectedCategoryId ? item.categoryId === selectedCategoryId : true;
      if (!matchesCategory) return false;
      if (!query) return true;
      return item.translations[lang]?.name?.toLowerCase().includes(query);
    });
  }, [lang, selectedCategoryId, searchQuery, menuItems]);

  const addToCart = useCallback((id: number) => {
    setCart(prev => {
      const idx = prev.findIndex(item => item.id === id);
      if (idx > -1) {
        const newCart = [...prev];
        newCart[idx] = { ...newCart[idx], quantity: newCart[idx].quantity + 1 };
        return newCart;
      }
      return [...prev, { id, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((id: number) => {
    setCart(prev => {
      const idx = prev.findIndex(item => item.id === id);
      if (idx === -1) return prev;
      if (prev[idx].quantity === 1) return prev.filter(item => item.id !== id);
      const newCart = [...prev];
      newCart[idx] = { ...newCart[idx], quantity: newCart[idx].quantity - 1 };
      return newCart;
    });
  }, []);

  // --- RENDER: ADMIN DASHBOARD ---
  if (view === 'admin_dashboard') {
    return (
      <AdminLayout currentView={adminView} onChangeView={setAdminView} onLogout={handleLogout}>
        {adminView === 'admin_home' && <AdminDashboard items={menuItems} categories={categories} />}

        {adminView === 'admin_upload' && (
          <ItemWizard
            categories={categories}
            onSave={addItem}
            onAddCategory={(cat) => setCategories(prev => [...prev, cat])}
            onCancel={() => setAdminView('admin_home')}
          />
        )}

        {adminView === 'admin_items' && (
          <ItemsList
            items={menuItems}
            categories={categories}
            onUpdate={updateItem}
            onDelete={deleteItem}
          />
        )}

        {adminView === 'admin_sections' && (
          <AdminSections
            sections={sections}
            onAdd={(s) => setSections(prev => [...prev, s])}
            onUpdate={(id, s) => setSections(prev => prev.map(sec => sec.id === id ? { ...sec, ...s } : sec))}
            onDelete={(id) => setSections(prev => prev.filter(sec => sec.id !== id))}
            onSelect={(id) => {
              setAdminSelectedSectionId(id);
              setAdminView('admin_categories');
            }}
          />
        )}

        {adminView === 'admin_categories' && (
          <CategoryManager
            categories={adminSelectedSectionId ? categories.filter(c => c.sectionId === adminSelectedSectionId) : categories}
            sections={sections}
            items={menuItems}
            onUpdate={(id, p) => setCategories(prev => prev.map(c => c.id === id ? { ...c, ...p } : c))}
            onAdd={(c) => setCategories(prev => [...prev, c])}
            onDelete={(id) => setCategories(prev => prev.filter(c => c.id !== id))}
            onBack={adminSelectedSectionId ? () => { setAdminSelectedSectionId(null); setAdminView('admin_sections'); } : undefined}
            onManageItems={(catId) => {
              setAdminSelectedCategoryId(catId);
              setAdminView('admin_items_by_category');
            }}
          />
        )}

        {adminView === 'admin_items_by_category' && (
          <ItemsList
            items={menuItems}
            categories={categories}
            categoryId={adminSelectedCategoryId}
            onUpdate={updateItem}
            onDelete={deleteItem}
            onAdd={addItem}
            onBack={() => { setAdminSelectedCategoryId(null); setAdminView('admin_categories'); }}
          />
        )}

        {adminView === 'admin_settings' && (
          <SettingsManager
            settings={appSettings}
            onUpdate={(l: string, p: any) => setAppSettings(prev => ({ ...prev, [l]: { ...(prev[l] || {}), ...p } }))}
          />
        )}

        {adminView === 'admin_media' && (
          <MediaLibrary className="h-full" />
        )}
      </AdminLayout>
    );
  }

  // --- RENDER: ADMIN LOGIN ---
  if (view === 'admin_login') {
    return (
      <div className="min-h-screen bg-[#fdfaf7] flex flex-col items-center justify-center p-6 text-center" dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="w-32 h-32 bg-[#231f20] rounded-full p-6 border-2 border-[#c68a53] mb-8 shadow-2xl flex items-center justify-center">
          <span className="text-[#c68a53] font-black text-4xl">M</span>
        </div>
        <h2 className="text-3xl font-black text-[#231f20] mb-8">{t.adminLogin}</h2>
        <div className="bg-white p-8 rounded-[40px] shadow-2xl border border-gray-50 flex flex-col gap-6 w-full max-w-md">
          <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-gray-50 p-5 rounded-2xl text-center font-bold text-xl outline-none focus:ring-2 ring-[#c68a53]/20" />
          <button onClick={handleAdminLogin} className="w-full bg-[#231f20] text-[#c68a53] py-5 rounded-2xl font-black text-lg shadow-xl active:scale-95 transition-transform">LOG IN</button>
        </div>
        <button onClick={() => setView('home')} className="mt-8 text-gray-400 font-bold hover:text-[#c68a53]">Return Home</button>
      </div>
    );
  }

  // --- RENDER: CUSTOMER APP ---
  return (
    <div className={`min-h-screen flex flex-col w-full md:max-w-xl mx-auto bg-[#fdfaf7] shadow-2xl relative ${isRtl ? 'rtl text-right' : 'ltr text-left'}`} dir={isRtl ? 'rtl' : 'ltr'}>
      {isOffline && (
        <div className="bg-orange-600 text-white text-[10px] font-bold py-1.5 px-4 text-center sticky top-0 z-[100] flex items-center justify-center gap-2">
          <WifiOff size={12} /> You are offline
        </div>
      )}

      {/* HEADER */}
      <header className="relative z-20">
        <div className="poly-bg h-64 md:h-80 flex flex-col items-center justify-center pt-8 px-6 shadow-2xl relative overflow-hidden">
          {/* Decorative Circles */}
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-64 h-64 border border-[#c68a53] rounded-full"></div>
            <div className="absolute bottom-[-20%] right-[-10%] w-96 h-96 border border-[#c68a53] rounded-full"></div>
          </div>

          {view !== 'home' && (
            <button
              onClick={() => {
                if (view === 'cart') {
                  setView(selectedCategoryId ? 'items' : 'home');
                } else {
                  setSelectedCategoryId(null);
                  setView('home');
                }
              }}
              className="absolute top-8 start-6 bg-white/10 backdrop-blur-md rounded-2xl p-2.5 text-[#c68a53] border border-[#c68a53]/30 active:scale-90 transition-transform"
            >
              <ArrowLeft size={22} className={isRtl ? 'rotate-180' : ''} />
            </button>
          )}

          <button
            onClick={handleLogoClick}
            className={`w-40 h-40 md:w-64 md:h-64 bg-[#231f20] rounded-full shadow-[0_0_60px_rgba(198,138,83,0.5)] flex items-center justify-center overflow-hidden mb-4 border-[4px] border-[#c68a53] relative z-20 transition-all duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${isLogoZoomed ? 'scale-[2.5] rotate-y-180 shadow-[0_0_100px_rgba(198,138,83,0.8)]' : ''}`}
            style={{ perspective: '1000px', transformStyle: 'preserve-3d' }}
          >
            <img src={logoPath} className="w-full h-full object-cover" alt="Mazin Logo" onError={(e) => { e.currentTarget.src = 'data:image/svg+xml;base64,...'; }} />
          </button>

          <div className="absolute top-8 end-6">
            <div className="relative">
              <select value={lang} onChange={(e) => setLang(e.target.value as Language)} className="appearance-none bg-white/10 backdrop-blur-lg border border-[#c68a53]/40 text-[#c68a53] text-[10px] font-black px-5 py-2 rounded-xl outline-none pr-8 rtl:pr-4 rtl:pl-8 cursor-pointer shadow-lg">
                <option value="en" className="text-black">ENGLISH</option>
                <option value="ku" className="text-black">کوردی</option>
                <option value="ar" className="text-black">العربية</option>
                <option value="fa" className="text-black">فارسی</option>
              </select>
              <ChevronDown size={12} className="absolute top-1/2 -translate-y-1/2 end-3 text-[#c68a53] pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="relative -mt-10 bg-white rounded-t-[40px] px-6 md:px-10 pt-10 pb-6 border-b border-gray-100 shadow-[0_-15px_40px_-15px_rgba(0,0,0,0.1)]">
          <h1 className="text-2xl md:text-4xl font-black text-[#231f20] tracking-tight leading-none mb-2 text-center transition-all">{t.restaurantName}</h1>
          <div className="flex justify-center items-center gap-6 mt-3 text-gray-400 text-[10px] font-bold uppercase tracking-widest text-center">
            <div className="flex items-center gap-1.5"><MapPin size={12} className="text-[#c68a53]" /><span>{t.address}</span></div>
            <div className="w-1.5 h-1.5 bg-[#c68a53]/30 rounded-full"></div>
            <div className="flex items-center gap-1.5"><Phone size={12} className="text-[#c68a53]" /><span>{t.phone}</span></div>
          </div>

          <div className="flex gap-3 mt-8 bg-gray-50 p-1.5 rounded-[22px] border border-gray-100 overflow-x-auto">
            {sections.map(section => (
              <button
                key={section.id}
                onClick={() => { setActiveSectionId(section.id); setView('home'); setSelectedCategoryId(null); }}
                className={`flex-1 min-w-[100px] py-4 rounded-2xl text-base font-black transition-all duration-300 flex items-center justify-center gap-2 ${activeSectionId === section.id ? 'bg-[#231f20] text-[#c68a53] shadow-2xl scale-[1.02]' : 'text-gray-400'}`}
              >
                {/* Icons could be mapped if needed, or just text */}
                {section.translations[lang]}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 px-4 md:px-8 pb-32 md:pb-44 pt-6 view-transition">
        {view === 'home' && (
          <>
            <div className="relative mb-8">
              <input type="text" placeholder={t.search} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-white rounded-[22px] px-7 py-5 outline-none text-base font-bold border border-gray-100 focus:border-[#c68a53]/30 transition-all shadow-xl shadow-gray-200/50" />
              <Search className="absolute end-6 top-1/2 -translate-y-1/2 text-[#c68a53]" size={20} />
            </div>
            <div className="grid grid-cols-1 gap-4 md:gap-6">
              {filteredCategories.map(category => (
                <button key={category.id} onClick={() => { setSelectedCategoryId(category.id); setView('items'); }} className="relative h-32 md:h-44 w-full rounded-[35px] overflow-hidden group shadow-2xl active:scale-95 transition-all hover:translate-y-[-4px]">
                  <div className="w-full h-full">
                    <img src={category.image} className="w-full h-full object-cover group-hover:scale-110 duration-1000" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#231f20] via-[#231f20]/20 to-transparent"></div>
                  </div>
                  <div className="absolute inset-0 flex flex-col justify-end p-8">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-6 bg-[#c68a53] rounded-full"></div>
                      <h2 className="text-white text-3xl font-black uppercase tracking-tight">{category.translations[lang]}</h2>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {view === 'items' && (
          <div className="flex flex-col gap-8 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-black text-[#231f20] uppercase flex items-center gap-4">
                <span className="w-2.5 h-10 bg-[#c68a53] rounded-full"></span>
                {currentCategory?.translations[lang]}
              </h2>
              <div className="flex items-center gap-1 bg-[#76a35a]/10 px-4 py-1.5 rounded-full">
                <Leaf size={14} className="text-[#76a35a]" />
                <span className="text-[10px] font-black text-[#76a35a] uppercase">Premium Keto</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-8 md:gap-14">
              {filteredItems.map(item => {
                const qty = cart.find(c => c.id === item.id)?.quantity || 0;
                return (
                  <div key={item.id} className="flex flex-col gap-6 group">
                    <div className="img-container rounded-[45px] shadow-[0_20px_40px_-15px_rgba(35,31,32,0.2)] border-[6px] border-white overflow-hidden relative">
                      <img src={item.image} className="w-full object-cover group-hover:scale-105 duration-700" loading="lazy" />
                      <div className="absolute top-6 end-6 bg-[#231f20]/95 backdrop-blur-md px-5 py-2.5 rounded-[20px] font-black text-[#c68a53] shadow-2xl text-lg border border-[#c68a53]/20">
                        {item.price.toLocaleString()} <span className="text-[10px] opacity-70 ml-1">{t.currency}</span>
                      </div>
                    </div>
                    <div className="px-3 flex flex-col gap-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-3xl font-black text-[#231f20] leading-tight mb-1 group-hover:text-[#c68a53] transition-colors">{item.emoji ? <span className="mr-2">{item.emoji}</span> : null}{item.translations[lang]?.name}</h3>
                        </div>
                        <div className="flex items-center gap-3">
                          {qty > 0 ? (
                            <div className="flex items-center gap-4 bg-white rounded-3xl p-1 shadow-2xl border border-gray-100">
                              <button onClick={() => removeFromCart(item.id)} className="w-10 h-10 rounded-full bg-gray-50 text-red-500 shadow-sm flex items-center justify-center active:scale-90"><Minus size={18} /></button>
                              <span className="font-black text-lg w-6 text-center text-[#231f20]">{qty}</span>
                              <button onClick={() => addToCart(item.id)} className="w-10 h-10 rounded-full bg-[#231f20] text-[#c68a53] shadow-lg flex items-center justify-center active:scale-90"><Plus size={18} /></button>
                            </div>
                          ) : (
                            <button onClick={() => addToCart(item.id)} className="w-16 h-16 flex items-center justify-center rounded-[24px] bg-[#231f20] text-[#c68a53] shadow-[0_15px_30px_rgba(35,31,32,0.3)] active:scale-95 transition-all hover:bg-[#c68a53] hover:text-white border-b-4 border-black/30">
                              <Plus size={32} />
                            </button>
                          )}
                        </div>
                      </div>
                      {item.translations[lang]?.description && (
                        <p className="text-gray-500 text-xs leading-relaxed border-t border-gray-100 pt-3 italic">{item.translations[lang].description}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {view === 'cart' && (
          <div className="flex flex-col gap-8 pt-4">
            <h2 className="text-3xl font-black text-[#231f20] border-b border-gray-100 pb-6 flex items-center gap-4">
              <ShoppingBag className="text-[#c68a53]" size={32} /> {t.myOrder}
            </h2>
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-28 text-gray-200">
                <div className="w-32 h-32 bg-gray-50 rounded-full flex items-center justify-center mb-6"><ShoppingBag size={50} strokeWidth={1} /></div>
                <p className="font-black text-gray-400 uppercase tracking-widest">Your basket is empty</p>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {cart.map(cartItem => {
                  const item = menuItems.find(i => i.id === cartItem.id);
                  if (!item) return null;
                  return (
                    <div key={item.id} className="flex justify-between items-center p-5 bg-white rounded-[35px] shadow-xl border border-gray-50">
                      <div className="flex items-center gap-5">
                        <img src={item.image} className="w-20 h-20 rounded-[24px] object-cover shadow-lg border-2 border-white" />
                        <div className="flex flex-col">
                          <span className="font-black text-[#231f20] text-base leading-tight">{item.emoji} {item.translations[lang].name}</span>
                          <span className="text-[#c68a53] font-black text-sm mt-1.5">{(item.price * cartItem.quantity).toLocaleString()} IQD</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-1.5 border border-gray-100">
                        <button onClick={() => removeFromCart(item.id)} className="text-red-500 p-1.5 active:scale-95"><Minus size={20} /></button>
                        <span className="font-black text-lg w-6 text-center text-[#231f20]">{cartItem.quantity}</span>
                        <button onClick={() => addToCart(item.id)} className="text-[#c68a53] p-1.5 active:scale-95"><Plus size={20} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* FOOTER NAV (Customer) */}
      {view !== 'home' && view !== 'cart' && (
        <div className="fixed bottom-20 md:bottom-24 left-0 right-0 px-4 md:px-8 z-50 pointer-events-none w-full md:max-w-xl mx-auto">
          {cart.length > 0 && (
            <button onClick={() => setView('cart')} className="w-full bg-[#231f20] text-[#c68a53] py-5 rounded-[30px] shadow-2xl font-black text-xl pointer-events-auto flex items-center justify-between px-8 border-b-4 border-black/30 active:scale-95 transition-transform">
              <span>{t.showOrder}</span>
              <div className="flex items-center gap-4">
                <span className="text-white text-base opacity-50 font-normal">|</span>
                <span>{(cart.reduce((acc, curr) => acc + (menuItems.find(i => i.id === curr.id)?.price || 0) * curr.quantity, 0)).toLocaleString()} IQD</span>
              </div>
            </button>
          )}
        </div>
      )}

      {/* BRANDING FOOTER */}
      <div className="fixed bottom-0 left-0 right-0 z-[60] bg-[#231f20] py-3 px-4 shadow-[0_-10px_30px_rgba(0,0,0,0.4)] flex items-center justify-center gap-3 w-full md:max-w-xl mx-auto rounded-t-[25px] border-t border-[#c68a53]/20">
        <span className="font-bold text-[10px] md:text-sm text-center text-white/90">تاکە شوێن بۆ سلامەتی تۆ Mazin For Keto هەڵبژێرە</span>
        <div className="relative group perspective">
          <img src={logoPath} className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-[#c68a53] group-hover:scale-[4] group-hover:-translate-y-4 transition-all duration-500 ease-out origin-bottom shadow-lg z-50 bg-[#231f20] object-cover" />
        </div>
      </div>
    </div>
  );
};

export default App;
