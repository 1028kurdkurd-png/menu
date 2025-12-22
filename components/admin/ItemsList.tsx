import React, { useState, useMemo } from 'react';
import { Search, Edit2, Trash2, Plus } from 'lucide-react';
import { MenuItem, Category, TranslationStrings } from '../../types';
import ProductForm from './ProductForm';

interface ItemsListProps {
    items: MenuItem[];
    categories: Category[];
    onUpdate: (id: number, item: Partial<MenuItem>) => void;
    onDelete: (id: number) => void;
    onAdd?: (item: MenuItem) => void;
    categoryId?: string | null;
    onBack?: () => void;
    t: TranslationStrings;
}

const ItemsList: React.FC<ItemsListProps> = ({ items, categories, onUpdate, onDelete, onAdd, categoryId, onBack, t }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [isAdding, setIsAdding] = useState(false);
    const [filterCategory, setFilterCategory] = useState<string>(categoryId || 'all');

    // Sync filter if categoryId prop changes
    React.useEffect(() => {
        if (categoryId) setFilterCategory(categoryId);
    }, [categoryId]);

    const filteredItems = useMemo(() => {
        return items.filter(item => {
            const matchesSearch = item.translations.ku.name.includes(searchTerm) ||
                item.translations.en.name.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCategory = filterCategory === 'all' || item.categoryId === filterCategory;
            return matchesSearch && matchesCategory;
        });
    }, [items, searchTerm, filterCategory]);

    const handleSave = (item: MenuItem) => {
        if (editingId) {
            onUpdate(editingId, item);
            setEditingId(null);
        }
    };

    if (isAdding && onAdd) {
        return (
            <div className="animate-in slide-in-from-right duration-300">
                <ProductForm
                    categories={categories}
                    defaultCategoryId={categoryId || undefined}
                    onSubmit={(item) => { onAdd(item); setIsAdding(false); }}
                    onCancel={() => setIsAdding(false)}
                />
            </div>
        );
    }

    if (editingId) {
        const itemToEdit = items.find(i => i.id === editingId);
        if (!itemToEdit) return null;
        return (
            <div className="animate-in slide-in-from-right duration-300">
                <ProductForm
                    initialData={itemToEdit}
                    categories={categories}
                    onSubmit={handleSave}
                    onCancel={() => setEditingId(null)}
                />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in slide-in-from-right duration-500">
            {/* Header / Context Bar */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-[24px] shadow-sm border border-gray-100">
                {onBack && (
                    <button onClick={onBack} className="self-start md:self-auto text-gray-500 hover:text-[#c68a53] flex items-center gap-2 font-bold">
                        <span className="text-xl">←</span> {t.back}
                    </button>
                )}

                <div className="relative w-full md:w-80">
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder={t.search}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-gray-50 border-none rounded-xl py-3 pr-12 pl-4 font-bold outline-none focus:ring-2 ring-[#c68a53]/20"
                    />
                </div>

                {!categoryId && (
                    <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="w-full md:w-auto p-3 rounded-xl bg-gray-50 font-bold text-gray-600 outline-none"
                    >
                        <option value="all">{t.categories}</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.translations.ku}</option>)}
                    </select>
                )}

                {categoryId && onAdd && (
                    <button onClick={() => setIsAdding(true)} className="w-full md:w-auto px-6 py-3 bg-[#231f20] text-[#c68a53] rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#c68a53] hover:text-white transition-colors shadow-lg">
                        <Plus size={18} /> {t.addItem}
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 gap-4">
                {filteredItems.map(item => {
                    const catName = categories.find(c => c.id === item.categoryId)?.translations.ku || 'N/A';
                    return (
                        <div key={item.id} className="group bg-white p-4 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-md transition-all flex items-center gap-4">
                            <div className="w-20 h-20 rounded-2xl bg-gray-50 overflow-hidden flex-shrink-0">
                                <img src={item.image} alt="" className="w-full h-full object-cover" />
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs font-bold text-[#c68a53] bg-orange-50 px-2 py-0.5 rounded-full">{catName}</span>
                                </div>
                                <h3 className="font-black text-[#231f20] text-lg truncate">{item.translations.ku.name}</h3>
                                <p className="text-gray-400 text-sm">{item.price.toLocaleString()} IQD</p>
                            </div>

                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => setEditingId(item.id)}
                                    className="p-3 bg-blue-50 text-blue-500 rounded-xl hover:bg-blue-100 transition-colors"
                                >
                                    <Edit2 size={18} />
                                </button>
                                <button
                                    onClick={() => { if (window.confirm(t.deleteConfirm)) onDelete(item.id); }}
                                    className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-colors"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    );
                })}
                {filteredItems.length === 0 && (
                    <div className="text-center py-20 text-gray-400 font-bold">{t.noItems}</div>
                )}
            </div>
        </div>
    );
};

export default ItemsList;
