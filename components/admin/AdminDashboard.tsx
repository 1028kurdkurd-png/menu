import React, { useMemo } from 'react';
import { Package, Layers, ShoppingBag, TrendingUp } from 'lucide-react';
import { MenuItem, Category } from '../../types';

interface AdminDashboardProps {
    items: MenuItem[];
    categories: Category[];
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ items, categories }) => {
    const stats = useMemo(() => [
        { label: 'کۆی بەرهەمەکان', value: items.length, icon: Package, color: 'text-blue-500', bg: 'bg-blue-50' },
        { label: 'کۆی هاوپۆلەکان', value: categories.length, icon: Layers, color: 'text-purple-500', bg: 'bg-purple-50' },
        { label: 'داواکاری ئەمڕۆ', value: '0', icon: ShoppingBag, color: 'text-orange-500', bg: 'bg-orange-50' }, // Placeholder for now
        { label: 'چالاکی', value: 'Active', icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-50' },
    ], [items, categories]);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-black text-[#231f20]">بەخێربێیتەوە بەڕێوبەر 👋</h1>
                <p className="text-gray-500 font-medium">پوختەیەک لە داتاکانی ئەمڕۆ</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => (
                    <div key={index} className="bg-white p-6 rounded-[24px] shadow-sm border border-gray-100 flex flex-col items-center text-center gap-4 hover:shadow-md transition-shadow">
                        <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color}`}>
                            <stat.icon size={28} />
                        </div>
                        <div>
                            <div className="text-3xl font-black text-[#231f20] mb-1">{stat.value}</div>
                            <div className="text-xs text-gray-400 font-bold uppercase tracking-wider">{stat.label}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Activity / Quick Tips can go here */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-8 rounded-[30px] shadow-sm border border-gray-100">
                    <h3 className="font-bold text-lg mb-4 text-[#231f20]">ڕێنمایی خێرا</h3>
                    <ul className="space-y-3 text-sm text-gray-500">
                        <li className="flex items-center gap-2">• بۆ زیادکردنی خواردن بڕۆ بەشی "زیادکردن"</li>
                        <li className="flex items-center gap-2">• دەتوانیت نرخ و وێنەکان لە "لیستی خواردن" بگۆڕیت</li>
                        <li className="flex items-center gap-2">• هەمیشە پاش گۆڕانکاری دوگمەی "پاشکەوتکردن" دابگرە</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
