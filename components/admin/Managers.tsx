
import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Save } from 'lucide-react';
import MediaLibrary from './MediaLibrary';
import { MenuItem, Category, Section } from '../../types';

import { TranslationStrings } from '../../types';

interface CategoryManagerProps {
    categories: Category[];
    sections?: Section[];
    onUpdate: (id: string, cat: Partial<Category>) => void;
    onAdd: (cat: Category) => void;
    onDelete: (id: string) => void;
    onBack?: () => void;
    onManageItems?: (id: string) => void;
    items?: MenuItem[]; // For calculating counts
    t: TranslationStrings;
}

export const CategoryManager: React.FC<CategoryManagerProps> = ({ categories, sections, onUpdate, onAdd, onDelete, onBack, onManageItems, items = [], t }) => {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [mediaModalId, setMediaModalId] = useState<string | null>(null);

    const handleAddNew = () => {
        const newId = `cat_${Date.now()}`;
        onAdd({
            id: newId,
            sectionId: sections?.[0]?.id || 'main',
            image: '',
            isActive: true, // Default active
            translations: { ku: 'هاوپۆلی نوێ', ar: 'New', en: 'New', fa: 'New' }
        });
        setEditingId(newId);
    };

    const handleMoveCategory = (index: number, direction: 'up' | 'down') => {
        const sortedCategories = [...categories].sort((a, b) => (a.order || 0) - (b.order || 0));
        if (direction === 'up' && index > 0) {
            // Swap orders
            const current = sortedCategories[index];
            const prev = sortedCategories[index - 1];
            // Swap logic: if they have order, swap. If not, assign index.
            // Best approach: Re-assign orders for all based on current index, then swap.
            // Actually, simplest is to assume the array passed in `categories` is ALREADY sorted by service
            // But to be safe, let's use the sorted array index
            const tempOrder = current.order ?? index;
            const prevOrder = prev.order ?? (index - 1);

            // Just swap their orders in DB
            onUpdate(current.id, { order: prevOrder });
            onUpdate(prev.id, { order: tempOrder });

        } else if (direction === 'down' && index < sortedCategories.length - 1) {
            const current = sortedCategories[index];
            const next = sortedCategories[index + 1];
            const tempOrder = current.order ?? index;
            const nextOrder = next.order ?? (index + 1);

            onUpdate(current.id, { order: nextOrder });
            onUpdate(next.id, { order: tempOrder });
        }
    };

    return (
        <div className="space-y-6 animate-in slide-in-from-right duration-500">
            {onBack && (
                <button onClick={onBack} className="text-gray-500 hover:text-[#c68a53] flex items-center gap-2 font-bold mb-4">
                    <span className="text-2xl">←</span> {t.back}
                </button>
            )}
            <button onClick={handleAddNew} className="w-full py-4 bg-[#231f20] text-[#c68a53] rounded-[22px] font-black flex items-center justify-center gap-2 shadow-lg hover:translate-y-[-2px] transition-all">
                <Plus /> {t.addItem}
            </button>

            <div className="grid grid-cols-1 gap-4">
                {categories.map((cat, idx) => {
                    const itemCount = items.filter(i => i.categoryId === cat.id).length;
                    return (
                        <div key={cat.id} className={`bg-white p-6 rounded-[24px] border ${cat.isActive === false ? 'border-red-100 bg-red-50/10' : 'border-gray-100'} shadow-sm transition-all`}>
                            <div className="flex flex-col md:flex-row gap-6 items-start">
                                <div className="relative w-full md:w-32 h-32 bg-gray-50 rounded-2xl overflow-hidden group shrink-0">
                                    {cat.image ? <img src={cat.image} className={`w-full h-full object-cover ${!cat.isActive && 'grayscale'}`} /> : <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">{t.noImages}</div>}
                                    <button
                                        onClick={() => setMediaModalId(cat.id)}
                                        className="absolute inset-0 bg-black/0 hover:bg-black/20 w-full h-full transition-colors cursor-pointer"
                                    />
                                    {/* Sort Buttons Overlay */}
                                    <div className="absolute top-2 left-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleMoveCategory(idx, 'up'); }}
                                            disabled={idx === 0}
                                            className="w-6 h-6 bg-white/30 backdrop-blur-md rounded-full text-white flex items-center justify-center hover:bg-[#c68a53] disabled:opacity-20"
                                        >
                                            ↑
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleMoveCategory(idx, 'down'); }}
                                            disabled={idx === categories.length - 1}
                                            className="w-6 h-6 bg-white/30 backdrop-blur-md rounded-full text-white flex items-center justify-center hover:bg-[#c68a53] disabled:opacity-20"
                                        >
                                            ↓
                                        </button>
                                    </div>
                                    <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] py-1 text-center font-bold pointer-events-none">{t.changeImage}</div>
                                </div>

                                <div className="flex-1 space-y-4 w-full">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-black text-white bg-[#c68a53] px-2 py-1 rounded-lg shadow-sm">{itemCount} {t.itemsCount}</span>
                                            <label className="flex items-center gap-2 cursor-pointer bg-gray-100 px-3 py-1 rounded-lg hover:bg-gray-200 transition-colors">
                                                <input
                                                    type="checkbox"
                                                    checked={cat.isActive !== false}
                                                    onChange={(e) => onUpdate(cat.id, { isActive: e.target.checked })}
                                                    className="w-4 h-4 accent-[#c68a53]"
                                                />
                                                <span className={`text-xs font-bold ${cat.isActive !== false ? 'text-green-600' : 'text-gray-400'}`}>
                                                    {cat.isActive !== false ? t.active : t.hidden}
                                                </span>
                                            </label>
                                        </div>
                                        <span className="text-[10px] text-gray-300 font-mono">{cat.id}</span>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <input
                                            value={cat.translations.ku}
                                            onChange={(e) => onUpdate(cat.id, { translations: { ...cat.translations, ku: e.target.value } })}
                                            className="bg-gray-50 p-3 rounded-xl font-bold text-right outline-none focus:ring-1 ring-[#c68a53]" placeholder={t.kurdishName}
                                        />
                                        <input
                                            value={cat.translations.ar}
                                            onChange={(e) => onUpdate(cat.id, { translations: { ...cat.translations, ar: e.target.value } })}
                                            className="bg-gray-50 p-3 rounded-xl font-bold text-right outline-none focus:ring-1 ring-[#c68a53]" placeholder="Arabic"
                                        />
                                        <input
                                            value={cat.translations.fa}
                                            onChange={(e) => onUpdate(cat.id, { translations: { ...cat.translations, fa: e.target.value } })}
                                            className="bg-gray-50 p-3 rounded-xl font-bold text-right outline-none focus:ring-1 ring-[#c68a53]" placeholder="Farsi"
                                        />
                                        <input
                                            value={cat.translations.en}
                                            onChange={(e) => onUpdate(cat.id, { translations: { ...cat.translations, en: e.target.value } })}
                                            className="bg-gray-50 p-3 rounded-xl font-bold text-left ltr outline-none focus:ring-1 ring-[#c68a53]" placeholder={t.englishName}
                                        />
                                    </div>

                                    <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-gray-50">
                                        <select
                                            value={cat.sectionId}
                                            onChange={(e) => onUpdate(cat.id, { sectionId: e.target.value })}
                                            className="bg-gray-50 p-2 rounded-xl text-sm font-bold w-full sm:w-auto outline-none"
                                        >
                                            {sections?.map(s => (
                                                <option key={s.id} value={s.id}>{s.translations.ku} ({s.id})</option>
                                            )) || <option value="main">Main</option>}
                                        </select>

                                        {onManageItems && (
                                            <button
                                                onClick={() => onManageItems(cat.id)}
                                                className="flex-1 bg-[#231f20] text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-[#c68a53] transition-colors shadow-md flex items-center justify-center gap-2"
                                            >
                                                {t.manageFoods} ({itemCount})
                                            </button>
                                        )}

                                        <button onClick={() => { if (confirm(t.deleteConfirm)) onDelete(cat.id) }} className="w-10 h-10 flex items-center justify-center bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-colors">
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}

                {mediaModalId && (
                    <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                        <div className="bg-white rounded-[30px] w-full max-w-4xl h-[80vh] overflow-hidden relative shadow-2xl">
                            <MediaLibrary
                                isModal
                                onClose={() => setMediaModalId(null)}
                                onSelect={(img) => {
                                    onUpdate(mediaModalId, { image: img.data });
                                    setMediaModalId(null);
                                }}
                                t={t}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export const SettingsManager: React.FC<any> = ({ settings, onUpdate, t }) => {
    return (
        <div className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100">
            <h2 className="text-xl font-black mb-6">{t.restaurantInfo}</h2>
            <div className="space-y-6">
                {(['ku', 'en', 'ar', 'fa'] as const).map(lang => (
                    <div key={lang} className="p-4 border border-gray-100 rounded-2xl bg-gray-50/50">
                        <h3 className="font-bold uppercase mb-3 text-[#c68a53]">{lang}</h3>
                        <div className="space-y-3">
                            <input
                                value={settings[lang]?.restaurantName ?? ''}
                                onChange={(e) => onUpdate(lang, { restaurantName: e.target.value })}
                                placeholder={t.restaurantName}
                                className="w-full p-3 rounded-xl bg-white border border-gray-100 outline-none focus:border-[#c68a53]"
                            />
                            <input
                                value={settings[lang]?.phone ?? ''}
                                onChange={(e) => onUpdate(lang, { phone: e.target.value })}
                                placeholder={t.phone}
                                className="w-full p-3 rounded-xl bg-white border border-gray-100 outline-none focus:border-[#c68a53]"
                            />
                        </div>
                    </div>
                ))}

                <div className="pt-6 border-t border-gray-100">
                    <button
                        onClick={() => {
                            const data = {
                                items: JSON.parse(localStorage.getItem('mazin_menu_items') || '[]'),
                                categories: JSON.parse(localStorage.getItem('mazin_categories') || '[]'),
                                settings: JSON.parse(localStorage.getItem('mazin_app_settings') || '{}')
                            };
                            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `menu_backup_${new Date().toISOString().split('T')[0]}.json`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                        }}
                        className="w-full py-4 bg-gray-900 text-white rounded-2xl font-black shadow-lg hover:bg-black transition-colors flex items-center justify-center gap-2"
                    >
                        <Save size={20} />
                        {t.exportJSON}
                    </button>
                    <p className="text-center text-xs text-gray-400 mt-2 font-bold">{t.exportDesc}</p>
                </div>
            </div>
        </div>
    );
};
