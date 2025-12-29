import React, { useState, useMemo } from 'react';
import { Search, Edit2, Trash2, Plus, ChevronLeft, ChevronUp, ChevronDown } from 'lucide-react';
import { MenuItem, Category, TranslationStrings } from '../../types';
import ProductForm from './ProductForm';
import Button from '../ui/Button';

interface ItemsListProps {
    items: MenuItem[];
    categories: Category[];
    onUpdate: (_id: number, _item: Partial<MenuItem>) => void;
    onDelete: (_id: number) => void;
    onAdd?: (_item: MenuItem) => void;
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

    const handleMoveItem = (index: number, direction: 'up' | 'down') => {
        // We must operate on the FILTERED items or the FULL items? 
        // If we only sort filtered items, it might be weird. 
        // BUT usually admin wants to sort within a category. 
        // If sorting "All Items", it handles global order.

        // Let's operate on the displayed list `filteredItems` to make it intuitive.
        // BUT `filteredItems` is derived. We need to find the real items in `items` array to update.
        // Actually, simplest is to finding the item in the full `items` list and swapping with its neighbor in the FULL list 
        // OR standard reordering.

        // User Requirement: "Sort items ...". 
        // If filter is active (specific category), we should sort relative to that category?
        // Let's implement global sort for now, assuming user will likely sort inside a category view.
        // Wait, if I'm in Category A, and I move Item X up, it swaps with Item Y (also in Cat A).
        // If I'm in "All", it swaps with whatever is above it.

        // Let's use the `items` prop passed in which IS sorted by `menuService`.
        // We find the item at `index` (which index? `items.indexOf(item)`).

        if (direction === 'up' && index > 0) {
            const current = items[index];
            const prev = items[index - 1];
            const tempOrder = current.order ?? index;
            const prevOrder = prev.order ?? (index - 1);
            onUpdate(current.id, { order: prevOrder });
            onUpdate(prev.id, { order: tempOrder });
        } else if (direction === 'down' && index < items.length - 1) {
            const current = items[index];
            const next = items[index + 1];
            const tempOrder = current.order ?? index;
            const nextOrder = next.order ?? (index + 1);
            onUpdate(current.id, { order: nextOrder });
            onUpdate(next.id, { order: tempOrder });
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
                    <Button variant="ghost" size="sm" onClick={onBack} className="self-start md:self-auto text-gray-500 hover:text-[#c68a53] flex items-center gap-2 font-bold">
                        <ChevronLeft size={18} /> {t.back}
                    </Button>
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
                    <Button variant="primary" size="md" onClick={() => setIsAdding(true)} className="w-full md:w-auto flex items-center justify-center gap-2">
                        <Plus size={18} /> {t.addItem}
                    </Button>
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
                                <div className="flex flex-col gap-1 mr-2">
                                    <Button
                                        variant="icon"
                                        size="sm"
                                        onClick={(e) => { e.stopPropagation(); handleMoveItem(items.indexOf(item), 'up'); }}
                                        disabled={items.indexOf(item) === 0}
                                        className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 hover:bg-[#c68a53] hover:text-white disabled:opacity-20"
                                    >
                                        <ChevronUp size={14} />
                                    </Button>
                                    <Button
                                        variant="icon"
                                        size="sm"
                                        onClick={(e) => { e.stopPropagation(); handleMoveItem(items.indexOf(item), 'down'); }}
                                        disabled={items.indexOf(item) === items.length - 1}
                                        className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 hover:bg-[#c68a53] hover:text-white disabled:opacity-20"
                                    >
                                        <ChevronDown size={14} />
                                    </Button>
                                </div>
                                <Button
                                    onClick={() => setEditingId(item.id)}
                                    variant="icon"
                                    size="sm"
                                    className="p-3 bg-blue-50 text-blue-500 rounded-xl hover:bg-blue-100 transition-colors"
                                >
                                    <Edit2 size={18} />
                                </Button>
                                <Button
                                    onClick={() => { if (window.confirm(t.deleteConfirm)) onDelete(item.id); }}
                                    variant="icon"
                                    size="sm"
                                    className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-colors"
                                >
                                    <Trash2 size={18} />
                                </Button>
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
