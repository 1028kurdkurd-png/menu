import React from 'react';
import { LayoutDashboard, PlusCircle, List, Layers, Settings, LogOut, Menu, Image, User } from 'lucide-react';
import Button from '../ui/Button';

export type AdminView =
    | 'admin_home'
    | 'admin_sections'      // Manage Sections (Main, Sweets, etc)
    | 'admin_categories'    // Manage Categories (Pizza, Burger)
    | 'admin_items'         // List Items
    | 'admin_items_by_category' // List Items (Context aware)
    | 'admin_upload'        // Add Item Wizard
    | 'admin_settings'
    | 'admin_media'         // Media Library
    | 'admin_profiles';     // Manage Profiles

import { TranslationStrings } from '../../types';

interface AdminLayoutProps {
    currentView: AdminView;
    onChangeView: (_view: AdminView) => void;
    onLogout: () => void;
    children: React.ReactNode;
    t: TranslationStrings;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ currentView, onChangeView, onLogout, children, t }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

    const NavItem = ({ view, icon: Icon, label }: { view: AdminView; icon: any; label: string }) => {
        const isActive = currentView === view;
        return (
            <Button
                variant="ghost"
                size="md"
                onClick={() => {
                    onChangeView(view);
                    setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                    ? 'bg-[#c68a53] text-white shadow-lg shadow-[#c68a53]/20 font-bold'
                    : 'text-gray-500 hover:bg-gray-100 font-medium'
                    }`}
            >
                <Icon size={20} />
                <span className="text-base">{label}</span>
            </Button>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 flex text-right rtl" dir="rtl">
            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
        fixed lg:static inset-y-0 right-0 z-50
        w-72 bg-white border-l border-gray-100 shadow-2xl lg:shadow-none
        transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>
                <div className="h-full flex flex-col p-6">
                    {/* Logo Area */}
                    <div className="flex items-center justify-center py-8 border-b border-gray-100 mb-6">
                        <h2 className="text-2xl font-black text-[#231f20] tracking-tight">AD<span className="text-[#c68a53]">MIN</span></h2>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 space-y-2">
                        <NavItem view="admin_home" icon={LayoutDashboard} label={t?.dashboard || "Dashboard"} />
                        <NavItem view="admin_sections" icon={Layers} label={t?.sectionsNavbar || "Sections"} />
                        <NavItem view="admin_categories" icon={List} label={t?.categories || "Categories"} />
                        <NavItem view="admin_items" icon={List} label={t?.allItems || "All Items"} />
                        <div className="border-t border-gray-100 my-2"></div>
                        <NavItem view="admin_upload" icon={PlusCircle} label={t?.addProduct || "Add Product"} />
                        <NavItem view="admin_settings" icon={Settings} label={t?.settingsNavbar || "Settings"} />
                        <NavItem view="admin_profiles" icon={User} label="Profiles" />
                        <div className="border-t border-gray-100 my-2"></div>
                        <NavItem view="admin_media" icon={Image} label={t?.mediaLibrary || "Media Library"} />
                    </nav>

                    {/* Logout */}
                    <div className="pt-6 border-t border-gray-100">
                        <Button
                            onClick={onLogout}
                            variant="ghost"
                            size="md"
                            className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-all font-bold"
                        >
                            <LogOut size={20} />
                            <span>{t?.logoutButton || "Logout"}</span>
                        </Button> 
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
                {/* Mobile Header */}
                <header className="lg:hidden bg-white border-b p-4 flex justify-between items-center sticky top-0 z-30">
                    <Button variant="icon" size="sm" onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-gray-600">
                        <Menu size={24} />
                    </Button>
                    <span className="font-bold text-gray-800">Admin Panel</span>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-6 lg:p-10">
                    <div className="max-w-5xl mx-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
