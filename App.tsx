import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Search, MapPin, Phone, ArrowLeft, Plus, Minus, ShoppingBag, ChevronDown, WifiOff, Leaf, User, Mail, Facebook, Instagram, Video, MessageCircle, X } from 'lucide-react';
import { Language, CartItem, MenuItem, Category, Section, Profile, Role } from './types';
import { TRANSLATIONS } from './constants';

// Admin Components
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './components/admin/AdminDashboard';
import ItemWizard from './components/admin/ItemWizard';
import ItemsList from './components/admin/ItemsList';
import AdminSections from './components/admin/AdminSections';
import { CategoryManager, SettingsManager } from './components/admin/Managers';
import { ProfileManager } from './components/admin/ProfileManager';
import MediaLibrary from './components/admin/MediaLibrary';
import { AdminView } from './components/admin/AdminLayout';
import Button from './components/ui/Button';

import { menuService } from './services/menuService';

const App: React.FC = () => {
  // --- CORE STATE ---
  const [lang, setLang] = useState<Language>('ku');
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [view, setView] = useState<'home' | 'items' | 'cart' | 'admin_login' | 'admin_dashboard' | 'profiles' | 'profile_details'>('home');
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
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

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // --- DATA STATE (FIRESTORE SYNCED) ---
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);

  const [appSettings, setAppSettings] = useState<Record<string, any>>(() => {
    const saved = localStorage.getItem('mazin_app_settings');
    return saved ? JSON.parse(saved) : {};
  });

  // --- EFFECT: FIRESTORE SUBSCRIPTIONS ---
  useEffect(() => {
    // 1. Initialize DB if empty
    menuService.initializeData();

    // 2. Subscribe
    const unsubItems = menuService.subscribeToItems(setMenuItems);
    const unsubCats = menuService.subscribeToCategories(setCategories);
    const unsubSecs = menuService.subscribeToSections((secs) => {
      setSections(secs);
      // Default to first section if none selected
      if (!activeSectionId && secs.length > 0) {
        setActiveSectionId(secs[0].id);
      } else if (activeSectionId && secs.length > 0) {
        // Check if active section still exists? If not, reset.
        const exists = secs.find(s => s.id === activeSectionId);
        if (!exists) setActiveSectionId(secs[0].id);
      }
    });
    const unsubProfiles = menuService.subscribeToProfiles(setProfiles);
    const unsubRoles = menuService.subscribeToRoles(setRoles);

    return () => {
      unsubItems();
      unsubCats();
      unsubSecs();
      unsubProfiles();
      unsubRoles();
    };
  }, []); // Remove dependency on activeSectionId to avoid loops, or careful dependency management.
  // Actually, we need to be careful. The callback to subscribeToSections runs whenever sections update.
  // We should just update `sections` state, and have another effect set the default if needed.
  // BUT here I put logic inside the callback for simplicity in one go.
  // Note: `activeSectionId` inside the callback will be stale (closure).
  // Better approach: Use a separate effect.

  useEffect(() => {
    if (sections.length > 0) {
      const exists = sections.find(s => s.id === activeSectionId);
      if (!exists) {
        setActiveSectionId(sections[0].id);
      }
    }
  }, [sections, activeSectionId]);

  // --- REVIEW STATE ---
  const [previewItem, setPreviewItem] = useState<MenuItem | null>(null);

  // --- EFFECT: PERSISTENCE (SETTINGS ONLY) ---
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

  // --- LIVE UPDATE HANDLER: respond to 'mazin:update' events ---
  useEffect(() => {
    let timeout: any = null;
    const handler = async (e: Event & { detail?: any }) => {
      const c = (e as any)?.detail?.collection;
      clearTimeout(timeout);
      timeout = setTimeout(async () => {
        try {
          if (!c) {
            const [its, cats, secs] = await Promise.all([menuService.fetchItems(), menuService.fetchCategories(), menuService.fetchSections()]);
            setMenuItems(its);
            setCategories(cats);
            setSections(secs);
          } else if (c === 'menuItems') {
            const its = await menuService.fetchItems(); setMenuItems(its);
          } else if (c === 'categories') {
            const cats = await menuService.fetchCategories(); setCategories(cats);
          } else if (c === 'sections') {
            const secs = await menuService.fetchSections(); setSections(secs);
          } else if (c === 'profiles') {
            const profs = await menuService.fetchProfiles(); setProfiles(profs);
          } else if (c === 'roles') {
            const rs = await menuService.fetchRoles(); setRoles(rs);
          }
        } catch (err) {
          console.warn('mazin:update handler failed', err);
        }
      }, 150);
    };
    window.addEventListener('mazin:update', handler as EventListener);
    return () => {
      window.removeEventListener('mazin:update', handler as EventListener);
      if (timeout) clearTimeout(timeout);
    };
  }, []);

  // --- ACTIONS ---
  const handleAdminLogin = () => {
    const expected = (import.meta as any).env?.VITE_ADMIN_PASSWORD || 'SAFINketo55@';
    if (password === expected) {
      setIsAdmin(true);
      setView('admin_dashboard');
    } else {
      alert(t.adminLoginError);
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setView('home');
    setPassword('');
  };

  const updateItem = (id: number, patch: Partial<MenuItem>) => {
    menuService.updateItem(id, patch);
  };

  const addItem = (item: MenuItem) => {
    // Generate a random ID if not present? 
    // Types say id is number. We should probably just use Date.now() for unique numeric ID
    const newItem = { ...item, id: Date.now() };
    menuService.addItem(newItem);

    // Construct detailed message
    const cat = categories.find(c => c.id === item.categoryId);
    const sec = sections.find(s => s.id === cat?.sectionId);
    const itemName = item.translations[lang]?.name || 'Item';
    const catName = cat?.translations[lang] || 'Category';
    const secName = sec?.translations[lang] || 'Section';

    alert(`${t.itemAdded}\n"${itemName}" -> ${catName} (${secName})`);
    setAdminView('admin_items');
  };

  const deleteItem = (id: number) => {
    if (confirm(t.deleteConfirm)) {
      menuService.deleteItem(id);
    }
  };


  const handleDeleteRole = async (id: string) => {
    await menuService.deleteRole(id);
  };

  const handleAddRole = async (names: { ku: string, ar: string, fa: string, en: string }) => {
    const defaultName = names.en || names.ku || 'New Role';
    // Use timestamp to avoid duplicates if name is same
    const id = defaultName.toLowerCase().replace(/\s+/g, '_') + '_' + Date.now();
    await menuService.addRole({
      id,
      name: defaultName,
      translations: names,
      order: roles.length
    });
  };

  const handleUpdateRole = async (id: string, updates: Partial<Role>) => {
    await menuService.updateRole(id, updates);
  };

  const handleMoveRole = async (id: string, direction: 'up' | 'down') => {
    const sortedRoles = [...roles].sort((a, b) => (a.order || 0) - (b.order || 0));
    const index = sortedRoles.findIndex(r => r.id === id);
    if (index === -1) return;

    if (direction === 'up' && index > 0) {
      const prev = sortedRoles[index - 1];
      const curr = sortedRoles[index];
      const tempOrder = prev.order ?? (index - 1);
      const currOrder = curr.order ?? index;
      // Swap explicit orders
      await menuService.updateRole(curr.id, { order: tempOrder });
      await menuService.updateRole(prev.id, { order: currOrder });
    } else if (direction === 'down' && index < sortedRoles.length - 1) {
      const next = sortedRoles[index + 1];
      const curr = sortedRoles[index];
      const tempOrder = next.order ?? (index + 1);
      const currOrder = curr.order ?? index;
      await menuService.updateRole(curr.id, { order: tempOrder });
      await menuService.updateRole(next.id, { order: currOrder });
    }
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

  const cartTotal = useMemo(() => cart.reduce((acc, curr) => acc + (menuItems.find(i => i.id === curr.id)?.price || 0) * curr.quantity, 0), [cart, menuItems]);

  // --- RENDER: ADMIN DASHBOARD ---
  if (view === 'admin_dashboard') {
    return (
      <AdminLayout currentView={adminView} onChangeView={setAdminView} onLogout={handleLogout} t={t}>
        {adminView === 'admin_home' && <AdminDashboard items={menuItems} categories={categories} t={t} />}

        {adminView === 'admin_upload' && (
          <ItemWizard
            categories={categories}
            sections={sections}
            onSave={addItem}
            onAddCategory={(cat) => menuService.addCategory(cat)}
            onCancel={() => setAdminView('admin_home')}
            t={t}
          />
        )}

        {adminView === 'admin_items' && (
          <ItemsList
            items={menuItems}
            categories={categories}
            onUpdate={updateItem}
            onDelete={deleteItem}
            t={t}
          />
        )}

        {adminView === 'admin_sections' && (
          <AdminSections
            t={t}
            sections={sections}
            onAdd={(s) => menuService.addSection(s)}
            onUpdate={(id, s) => menuService.updateSection(id, s)}
            onDelete={(id) => menuService.deleteSection(id)}
            onSelect={(id) => {
              setAdminSelectedSectionId(id);
              setAdminView('admin_categories');
            }}
          />
        )}

        {adminView === 'admin_categories' && (
          <CategoryManager
            t={t}
            categories={adminSelectedSectionId ? categories.filter(c => c.sectionId === adminSelectedSectionId) : categories}
            sections={sections}
            items={menuItems}
            onUpdate={(id, p) => menuService.updateCategory(id, p)}
            onAdd={(c) => menuService.addCategory(c)}
            onDelete={(id) => menuService.deleteCategory(id)}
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
            t={t}
          />
        )}

        {adminView === 'admin_settings' && (
          <SettingsManager
            settings={appSettings}
            onUpdate={(l: string, p: any) => setAppSettings(prev => ({ ...prev, [l]: { ...(prev[l] || {}), ...p } }))}
            t={t}
            items={menuItems}
            categories={categories}
            sections={sections}

            profiles={profiles}
            roles={roles}
          />
        )}

        {adminView === 'admin_media' && (
          <MediaLibrary className="h-full" />
        )}

        {adminView === 'admin_profiles' && (
          <ProfileManager
            profiles={profiles}
            onAdd={(p) => menuService.addProfile(p)}
            onUpdate={(id, p) => menuService.updateProfile(id, p)}
            onDelete={(id) => menuService.deleteProfile(id)}
            t={t}
            isTeamSectionVisible={appSettings.showTeamSection !== false}
            onToggleTeamSection={(val) => setAppSettings(prev => ({ ...prev, showTeamSection: val }))}
            roles={roles}
            onAddRole={handleAddRole}
            onUpdateRole={handleUpdateRole}
            onMoveRole={handleMoveRole}
            onDeleteRole={handleDeleteRole}
          />
        )}
      </AdminLayout>
    );
  }

  // --- RENDER: ADMIN LOGIN ---
  if (view === 'admin_login') {
    return (
      <div className="min-h-screen bg-[#fdfaf7] flex flex-col items-center justify-center p-6 text-center" dir={isRtl ? 'rtl' : 'ltr'}>
        <div className="w-32 h-32 bg-[#2c2416] rounded-full p-6 border-2 border-[#b8956a] mb-8 shadow-2xl flex items-center justify-center">
          <span className="text-[#b8956a] font-black text-4xl">M</span>
        </div>
        <h2 className="text-3xl font-black text-[#231f20] mb-8">{t.adminLogin}</h2>
        <div className="bg-white p-8 rounded-[40px] shadow-2xl border border-gray-50 flex flex-col gap-6 w-full max-w-md">
          <input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-gray-50 p-5 rounded-2xl text-center font-bold text-xl outline-none focus:ring-2 ring-[#c68a53]/20" />
          <Button onClick={handleAdminLogin} size="lg" className="w-full bg-[#2c2416] text-[#b8956a] py-5 rounded-2xl font-black text-lg shadow-xl">{t.loginButton}</Button>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setView('home')} className="mt-8 text-gray-400 font-bold hover:text-[#c68a53]">{t.backToHome}</Button>
      </div>
    );
  }

  // --- RENDER: CUSTOMER APP ---
  return (
    <div className={`min-h-screen flex flex-col w-full max-w-[360px] sm:max-w-[480px] md:max-w-[640px] lg:max-w-[800px] xl:max-w-[900px] mx-auto bg-[#faf8f5] shadow-[0_0_28px_-8px_rgba(0,0,0,0.08)] md:my-6 md:rounded-[18px] overflow-hidden relative ${isRtl ? 'rtl text-right' : 'ltr text-left'}`} dir={isRtl ? 'rtl' : 'ltr'}>
      {isOffline && (
        <div className="bg-orange-600 text-white text-[10px] font-bold py-1.5 px-4 text-center sticky top-0 z-[100] flex items-center justify-center gap-2">
          <WifiOff size={12} /> {t.offline}
        </div>
      )}

      {/* HEADER */}
      <header className="relative z-20">
          <div className="poly-bg h-44 sm:h-56 md:h-72 flex flex-col items-center justify-center pt-6 px-4 sm:px-8 md:px-12 shadow-md relative overflow-hidden">
          {/* Decorative Circles */}
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-64 h-64 border border-[#c68a53] rounded-full"></div>
            <div className="absolute bottom-[-20%] right-[-10%] w-96 h-96 border border-[#c68a53] rounded-full"></div>
          </div>

          {view !== 'home' && (
            <Button
              variant="ghost"
              size="sm"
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
            </Button>
          )}

          <Button
            onClick={handleLogoClick}
            variant="ghost"
            size="lg"
            className={`w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 lg:w-40 lg:h-40 xl:w-48 xl:h-48 bg-[#231f20] rounded-full shadow-[0_0_70px_rgba(198,138,83,0.55)] flex items-center justify-center overflow-hidden mb-8 translate-y-[-15px] border-[5px] border-[#c68a53] relative z-20 transition-all duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${isLogoZoomed ? 'scale-[2.5] rotate-y-180 shadow-[0_0_120px_rgba(198,138,83,0.9)]' : ''}`}
            style={{ perspective: '1000px', transformStyle: 'preserve-3d' }}
          >
            <img src={logoPath} className="w-full h-full object-cover" alt={t.logoAlt} onError={(e) => { e.currentTarget.src = 'data:image/svg+xml;base64,...'; }} />
          </Button>

          <div className="absolute top-8 end-6 flex items-center gap-3">
            <div className="relative">
              <select value={lang} onChange={(e) => setLang(e.target.value as Language)} className="appearance-none bg-white/10 backdrop-blur-lg border border-[#c68a53]/40 text-[#c68a53] text-[10px] font-black px-5 py-2 rounded-xl outline-none pr-8 rtl:pr-4 rtl:pl-8 cursor-pointer shadow-lg">
                <option value="en" className="text-black">ENGLISH</option>
                <option value="ku" className="text-black">کوردی</option>
                <option value="ar" className="text-black">العربية</option>
                <option value="fa" className="text-black">فارسی</option>
              </select>
              <ChevronDown size={12} className="absolute top-1/2 -translate-y-1/2 end-3 text-[#c68a53] pointer-events-none" />
            </div>

            {cart.length > 0 && (
              <Button variant="primary" size="sm" onClick={() => setView('cart')} aria-label={t.showOrder} className="flex items-center gap-2 px-2 py-1">
                <ShoppingBag size={16} />
                <span className="hidden xs:hidden sm:inline">{cartTotal.toLocaleString()} {t.currency}</span>
              </Button>
            )} 
          </div>
        </div>

        <div className="relative -mt-10 bg-white rounded-t-[40px] px-4 sm:px-8 md:px-12 pt-10 pb-6 border-b border-gray-100 shadow-[0_-15px_40px_-15px_rgba(0,0,0,0.1)]">
          <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-black text-[#231f20] tracking-tight leading-none mb-2 text-center transition-all">{t.restaurantName}</h1>
          <div className="flex justify-center items-center gap-6 mt-3 text-gray-400 text-sm md:text-base font-bold uppercase tracking-widest text-center">
            <div className="flex items-center gap-2"><MapPin size={18} className="text-[#c68a53]" /><span>{t.address}</span></div>
            <div className="w-1.5 h-1.5 bg-[#c68a53]/30 rounded-full"></div>
            <div className="flex items-center gap-2"><Phone size={18} className="text-[#c68a53]" /><span>{t.phone}</span></div>
          </div>

          <div className="flex gap-3 mt-8 bg-gray-50 p-1.5 rounded-[22px] border border-gray-100 overflow-x-auto">
            {sections.map(section => (
              <Button
                key={section.id}
                variant="ghost"
                size="md"
                onClick={() => { setActiveSectionId(section.id); setView('home'); setSelectedCategoryId(null); }}
                className={`flex-1 min-w-[90px] py-3 rounded-2xl text-sm font-black transition-all duration-300 flex items-center justify-center gap-2 ${activeSectionId === section.id ? 'bg-[#231f20] text-[#c68a53] shadow-2xl scale-[1.02]' : 'text-gray-400'}`}
              >
                {/* Icons could be mapped if needed, or just text */}
                {section.translations[lang]}
              </Button>
            ))}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 px-4 sm:px-6 md:px-12 pt-6 view-transition">
        {view === 'home' && (
          <>
            <div className="relative mb-6">
              <input type="text" placeholder={t.search} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-white rounded-[22px] px-7 py-5 outline-none text-base font-bold border border-gray-100 focus:border-[#c68a53]/30 transition-all shadow-xl shadow-gray-200/50" />
              <Search className="absolute end-6 top-1/2 -translate-y-1/2 text-[#c68a53]" size={20} />
            </div>

            {appSettings.showTeamSection !== false && (
              <Button variant="primary" size="lg" onClick={() => setView('profiles')} className="w-full mb-8 flex items-center justify-center gap-3">
                <User size={24} />
                <span>{t.team}</span>
              </Button>
            )}

            <div className="grid grid-cols-1 gap-4 md:gap-6">
              {filteredCategories.map(category => (
                <Button key={category.id} onClick={() => { setSelectedCategoryId(category.id); setView('items'); }} variant="ghost" size="lg" className="relative h-28 sm:h-36 md:h-44 w-full rounded-[20px] overflow-hidden group shadow-2xl active:scale-95 transition-all hover:translate-y-[-4px] p-0">
                  <div className="w-full h-full flex items-center justify-center bg-transparent">
                    <img src={category.image || logoPath} className="max-w-full max-h-full object-contain group-hover:scale-105 duration-1000" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#231f20] via-[#231f20]/20 to-transparent"></div>
                  </div>
                  <div className="absolute inset-0 flex flex-col justify-end p-6">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-1.5 h-6 bg-[#c68a53] rounded-full"></div>
                      <h2 className="text-white text-xl sm:text-2xl font-black uppercase tracking-tight">{category.translations[lang]}</h2>
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          </>
        )}

        {view === 'profiles' && (
          <div className="flex flex-col gap-8 animate-in slide-in-from-right duration-500">
            <h2 className="text-3xl font-black text-[#231f20] flex items-center gap-3 mb-2">
              <span className="w-2.5 h-10 bg-[#c68a53] rounded-full"></span>
              {t.restaurantName} Team
            </h2>

            {(roles.length > 0 ? roles : ['staff']).map(roleItem => {
              const roleId = typeof roleItem === 'string' ? roleItem : roleItem.id;
              const roleName = typeof roleItem === 'string' ? 'Staff' : roleItem.name;

              // If no roles defined yet, fallback to logic? No, we load INITIAL_ROLES.
              // Logic: show profiles for this role.
              const groupProfiles = profiles.filter(p => p.isActive && (p.role === roleId || (!p.role && roleId === 'staff')));

              if (groupProfiles.length === 0) return null;

              const displayLabel = (t as any)[`role_${roleId}`] || roleName;

              return (
                <div key={roleId} className="flex flex-col gap-4">
                  <h3 className="text-xl font-black text-[#c68a53] uppercase tracking-wider border-b border-gray-100 pb-2">
                    {displayLabel}
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {groupProfiles.map(profile => (
                      <div
                        key={profile.id}
                        onClick={() => { setSelectedProfile(profile); setView('profile_details'); }}
                        className="bg-white p-6 rounded-[30px] shadow-xl flex flex-col items-center gap-4 cursor-pointer hover:scale-105 transition-transform border border-gray-50"
                      >
                        <div className="w-24 h-24 rounded-full border-4 border-[#c68a53]/20 overflow-hidden shadow-lg">
                          {profile.image ? <img src={profile.image} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-300"><User size={32} /></div>}
                        </div>
                        <div className="text-center">
                          <h3 className="font-black text-[#231f20] text-lg leading-tight">
                            {profile.translations?.[lang]?.name || profile.name}
                          </h3>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {view === 'profile_details' && selectedProfile && (
          <div className="flex flex-col gap-6 animate-in zoom-in-95 duration-300">
            <div className="bg-white rounded-[40px] shadow-2xl overflow-hidden relative">
              <div className="h-32 bg-[#231f20] relative">
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#c68a53] to-transparent"></div>
              </div>
              <div className="px-8 pb-8 flex flex-col items-center -mt-10 relative z-10">
                <div className="w-32 h-32 rounded-full border-[6px] border-white shadow-2xl overflow-hidden bg-gray-100 mb-4">
                  {selectedProfile.image ? <img src={selectedProfile.image} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-300"><User size={40} /></div>}
                </div>

                <h2 className="text-3xl font-black text-[#231f20] text-center mb-1">
                  {selectedProfile.translations?.[lang]?.name || selectedProfile.name}
                </h2>
                <p className="text-[#c68a53] font-bold text-sm uppercase tracking-widest mb-6 border-b border-gray-100 pb-4 w-full text-center">
                  {(() => {
                    const r = roles.find(r => r.id === selectedProfile.role);
                    return r?.translations?.[lang] || (t as any)[`role_${selectedProfile.role}`] || r?.name || 'Team Member';
                  })()}
                </p>

                {(selectedProfile.translations?.[lang]?.description || selectedProfile.description) && (
                  <div className="w-full bg-gray-50/80 p-6 rounded-[22px] border border-gray-100 mb-6 relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#c68a53]"></div>
                    <p className="text-[#231f20] font-medium leading-loose text-base md:text-lg text-justify whitespace-pre-wrap relative z-10">
                      {selectedProfile.translations?.[lang]?.description || selectedProfile.description}
                    </p>
                    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-[#c68a53]/5 rounded-full blur-2xl group-hover:bg-[#c68a53]/10 transition-colors"></div>
                  </div>
                )}

                <div className="w-full space-y-4">
                  {selectedProfile.phone && (
                    <a href={`tel:${selectedProfile.phone}`} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl hover:bg-[#c68a53] hover:text-white transition-colors group">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#231f20] shadow-sm group-hover:text-[#c68a53]">
                        <Phone size={20} />
                      </div>
                      <span className="font-bold text-lg">{selectedProfile.phone}</span>
                    </a>
                  )}
                  {selectedProfile.email && (
                    <a href={`mailto:${selectedProfile.email}`} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl hover:bg-[#c68a53] hover:text-white transition-colors group">
                      <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#231f20] shadow-sm group-hover:text-[#c68a53]">
                        <Mail size={20} />
                      </div>
                      <span className="font-bold text-lg truncate">{selectedProfile.email}</span>
                    </a>
                  )}

                  <div className="grid grid-cols-4 gap-3 pt-4">
                    {selectedProfile.socials.facebook && (
                      <a href={selectedProfile.socials.facebook} target="_blank" rel="noreferrer noopener" className="aspect-square bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors text-2xl">
                        <Facebook />
                      </a>
                    )}
                    {selectedProfile.socials.instagram && (
                      <a href={selectedProfile.socials.instagram} target="_blank" rel="noreferrer noopener" className="aspect-square bg-pink-50 text-pink-600 rounded-2xl flex items-center justify-center hover:bg-pink-600 hover:text-white transition-colors text-2xl">
                        <Instagram />
                      </a>
                    )}
                    {selectedProfile.socials.whatsapp && (
                      <a href={selectedProfile.socials.whatsapp} target="_blank" rel="noreferrer noopener" className="aspect-square bg-green-50 text-green-600 rounded-2xl flex items-center justify-center hover:bg-green-600 hover:text-white transition-colors text-2xl">
                        <MessageCircle />
                      </a>
                    )}
                    {selectedProfile.socials.tiktok && (
                      <a href={selectedProfile.socials.tiktok} target="_blank" rel="noreferrer noopener" className="aspect-square bg-gray-100 text-black rounded-2xl flex items-center justify-center hover:bg-black hover:text-white transition-colors text-2xl">
                        <Video />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'items' && (
          <div className="flex flex-col gap-8 pt-2">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-[#231f20] uppercase flex items-center gap-4">
                <span className="w-2.5 h-10 bg-[#c68a53] rounded-full"></span>
                {currentCategory?.translations[lang]}
              </h2>
              <div className="flex items-center gap-1 bg-[#76a35a]/10 px-4 py-1.5 rounded-full">
                <Leaf size={14} className="text-[#76a35a]" />
                <span className="text-[10px] font-black text-[#76a35a] uppercase">{t.premiumKeto}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:gap-10">
              {filteredItems.map(item => {
                const qty = cart.find(c => c.id === item.id)?.quantity || 0;
                return (
                  <div key={item.id} className="flex flex-col gap-4 group">
                    <div className="img-container h-24 sm:h-28 md:h-36 w-full mx-auto rounded-[16px] shadow-[0_8px_20px_-3px_rgba(35,31,32,0.12)] border-[3px] border-white overflow-hidden relative cursor-pointer active:scale-95 transition-all duration-300 hover:shadow-[0_12px_30px_-5px_rgba(35,31,32,0.2)]" onClick={() => setPreviewItem(item)}>
                      <div className="w-full h-full flex items-center justify-center bg-transparent">
                        <img src={item.image || logoPath} className="max-w-full max-h-full object-contain group-hover:scale-105 duration-500 filter brightness-105 contrast-105" loading="lazy" />
                      </div>
                      <div className="absolute bottom-2 end-2 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-[10px] font-black text-[#231f20] shadow-lg text-xs border border-gray-100 flex items-center gap-1">
                        {item.price.toLocaleString()} <span className="text-[9px] text-[#c68a53] font-bold">{t.currency}</span>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                    <div className="px-2 flex flex-col gap-2">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-2xl font-black text-[#231f20] leading-tight mb-1 group-hover:text-[#c68a53] transition-colors">{item.emoji ? <span className="mr-2">{item.emoji}</span> : null}{item.translations[lang]?.name}</h3>
                        </div>
                        <div className="flex items-center gap-2">
                          {qty > 0 ? (
                            <div className="flex items-center gap-3 bg-white rounded-3xl p-1 shadow-2xl border border-gray-100">
                              <Button variant="ghost" size="sm" onClick={() => removeFromCart(item.id)} className="w-8 h-8 rounded-full text-red-500 bg-gray-50 flex items-center justify-center"><Minus size={16} /></Button>
                              <span className="font-black text-base w-5 text-center text-[#231f20]">{qty}</span>
                              <Button variant="primary" size="sm" onClick={() => addToCart(item.id)} className="w-8 h-8 rounded-full flex items-center justify-center"><Plus size={16} /></Button>
                            </div>
                          ) : (
                            <Button variant="primary" size="md" onClick={() => addToCart(item.id)} className="w-12 h-12 flex items-center justify-center rounded-[20px] shadow-[0_10px_20px_rgba(35,31,32,0.2)]">
                              <Plus size={24} />
                            </Button>
                          )} 
                        </div>
                      </div>
                      {item.translations[lang]?.description && (
                        <p className="text-gray-500 text-[10px] leading-relaxed border-t border-gray-100 pt-2 italic line-clamp-2">{item.translations[lang].description}</p>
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
              <div className="flex flex-col items-center justify-center py-24 text-gray-200">
                <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-4"><ShoppingBag size={40} strokeWidth={1} /></div>
                <p className="font-black text-gray-400 uppercase tracking-widest text-sm">{t.emptyBasket}</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {cart.map(cartItem => {
                  const item = menuItems.find(i => i.id === cartItem.id);
                  if (!item) return null;
                  return (
                    <div key={item.id} className="flex justify-between items-center p-4 bg-white rounded-[28px] shadow-xl border border-gray-50">
                      <div className="flex items-center gap-4">
                        <img src={item.image || logoPath} className="w-16 h-16 rounded-[20px] object-cover shadow-lg border-2 border-white" />
                        <div className="flex flex-col">
                          <span className="font-black text-[#231f20] text-sm leading-tight">{item.emoji} {item.translations[lang].name}</span>
                          <span className="text-[#c68a53] font-black text-xs mt-1">{(item.price * cartItem.quantity).toLocaleString()} IQD</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 bg-gray-50 rounded-2xl p-1 border border-gray-100">
                        <Button variant="icon" size="sm" onClick={() => removeFromCart(item.id)} className="text-red-500 p-1 active:scale-95"><Minus size={16} /></Button>
                        <span className="font-black text-base w-5 text-center text-[#231f20]">{cartItem.quantity}</span>
                        <Button variant="icon" size="sm" onClick={() => addToCart(item.id)} className="text-[#c68a53] p-1 active:scale-95"><Plus size={16} /></Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {cart.length > 0 && (
              <div className="bg-[#231f20] text-[#c68a53] p-6 rounded-[30px] shadow-2xl border border-[#c68a53]/20">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-black uppercase">{t.total || 'Total'}</span>
                  <span className="text-2xl font-black">{cartTotal.toLocaleString()} {t.currency || 'IQD'}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* BRANDING FOOTER */}
        <div className="bg-[#231f20] mt-10 sm:mt-12 md:mt-16 pt-6 sm:pt-6 pb-4 md:pb-6 px-4 sm:px-6 flex items-center justify-center gap-4 w-full rounded-t-[28px] border-t border-[#c68a53]/20" style={{ paddingBottom: 'env(safe-area-inset-bottom, 20px)' }}>
          <span className="font-bold text-sm sm:text-base md:text-lg text-center text-white/90">{t.slogan}</span>
          <div className="relative group perspective">
            <img src={logoPath} alt={t.logoAlt} className="w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14 rounded-full border-2 border-[#c68a53] group-hover:scale-[4.5] group-hover:-translate-y-4 transition-all duration-500 ease-out origin-bottom shadow-lg z-50 bg-[#231f20] object-cover" />
          </div>
        </div>
      </main>

      {/* FOOTER NAV (Customer) */}
      {view !== 'home' && view !== 'cart' && (
        <div className="fixed bottom-4 sm:bottom-6 md:bottom-20 left-0 right-0 px-4 sm:px-6 md:px-8 z-50 pointer-events-none w-full md:max-w-[600px] mx-auto" style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}>
          {cart.length > 0 && (
            <Button variant="primary" size="lg" onClick={() => setView('cart')} aria-label={t.showOrder} className="w-full flex items-center justify-between px-4 sm:px-8">
              <span className="flex items-center gap-2">
                <ShoppingBag size={18} />
                <span className="hidden sm:inline">{t.showOrder}</span>
              </span>
              <span className="bg-[#c68a53] text-[#231f20] px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm md:text-sm">{cartTotal.toLocaleString()} {t.currency}</span>
            </Button>
          )}
        </div>
      )}



      {/* ITEM PREVIEW MODAL */}
      {previewItem && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={() => setPreviewItem(null)}>
          <div className="bg-white rounded-[35px] w-full max-w-sm overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPreviewItem(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/50 text-white rounded-full flex items-center justify-center backdrop-blur-md hover:bg-black/70 transition-colors"
            >
              <X size={18} />
            </Button>

            <div className="w-full h-80 relative">
              <img src={previewItem.image || logoPath} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <h3 className="text-2xl font-black mb-1">{previewItem.emoji} {previewItem.translations[lang]?.name}</h3>
                <span className="text-[#c68a53] font-black text-lg bg-black/40 px-3 py-1 rounded-lg backdrop-blur-md">
                  {previewItem.price.toLocaleString()} {t.currency}
                </span>
              </div>
            </div>

            <div className="p-6 pt-4">
              <h4 className="font-bold text-gray-400 text-xs uppercase tracking-widest mb-3">Description</h4>
              <p className="text-[#231f20] font-medium leading-relaxed text-sm">
                {previewItem.translations[lang]?.description || "No description available."}
              </p>

              <Button
                variant="primary"
                size="lg"
                onClick={() => { addToCart(previewItem.id); setPreviewItem(null); }}
                className="w-full mt-6 flex items-center justify-center gap-2"
              >
                <Plus size={20} /> {t.addToCart || "Add to Cart"}
              </Button> 
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
