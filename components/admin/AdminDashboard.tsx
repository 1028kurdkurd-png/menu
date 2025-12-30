import React, { useMemo } from 'react';
import { Package, Layers, ShoppingBag, TrendingUp, Download, UploadCloud } from 'lucide-react';
import { MenuItem, Category, TranslationStrings } from '../../types';
import ProgressBar from '../common/ProgressBar';
import { menuService } from '../../services/menuService';
import AdminOrders from './AdminOrders';
const ImportPreview = React.lazy(() => import('./ImportPreview'));
const AdminBackups = React.lazy(() => import('./AdminBackups'));

interface AdminDashboardProps {
    items: MenuItem[];
    categories: Category[];
    t: TranslationStrings;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ items, categories, t }) => {
    const stats = useMemo(() => [
        { label: t.totalItems, value: items.length, icon: Package, color: 'text-blue-500', bg: 'bg-blue-50' },
        { label: t.totalCategories, value: categories.length, icon: Layers, color: 'text-purple-500', bg: 'bg-purple-50' },
        { label: t.todaysOrders, value: '0', icon: ShoppingBag, color: 'text-orange-500', bg: 'bg-orange-50' }, // Placeholder
        { label: t.activity, value: 'Active', icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-50' },
    ], [items, categories, t]);

    const [isExporting, setIsExporting] = React.useState(false);
    const [exportProgress, setExportProgress] = React.useState<number | null>(null);
    const [showBackups, setShowBackups] = React.useState(false);

    const handleExport = async () => {
        if (isExporting) return null;
        setIsExporting(true);
        try {
            const payload = await menuService.exportData();
            const fileName = `backup_${new Date(payload.meta.createdAt).toISOString().replace(/[:.]/g,'-')}_v${payload.meta.version}.json`;
            payload.meta.fileName = fileName;
            const text = JSON.stringify(payload, null, 2);
            const blob = new Blob([text], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);

            // Upload to storage and save backup record (if possible)
            try {
                setExportProgress(0);
                const res: any = await menuService.saveBackupFile(payload, (pct) => setExportProgress(pct));
                const recId = await menuService.saveBackupRecord({ meta: payload.meta, performedBy: 'admin', fileUrl: res.url, storagePath: res.path, sizeBytes: res.sizeBytes });
                return { recordId: recId, fileUrl: res.url, storagePath: res.path } as any;
            } catch (e) {
                console.warn('Could not upload backup or save record', e);
                try { const recId = await menuService.saveBackupRecord({ meta: payload.meta, performedBy: 'admin' }); return { recordId: recId } as any; } catch (e2) { console.warn('Could not save backup record', e2); return null; }
            } finally { setExportProgress(null); }
        } catch (e) {
            console.error('Export failed', e);
            alert('Export failed: ' + String(e));
            return null;
        } finally {
            setIsExporting(false);
        }
    };

    const handleQuickExport = async () => {
        if (isExporting) return;
        setIsExporting(true);
        try {
            const res = await handleExport();
            // If handleExport returned recordId, fetch it else find latest
            let record: any = null;
            if (res?.recordId) {
                const list = await menuService.listBackups();
                record = list.find((b:any) => b.id === res.recordId) || null;
            } else {
                const list = await menuService.listBackups();
                record = list.sort((a:any,b:any)=> (b.meta?.createdAt||0)-(a.meta?.createdAt||0))[0] || null;
            }
            if (record) {
                alert('Export test complete. Backup record: ' + JSON.stringify({ id: record.id, fileUrl: record.fileUrl || record.storagePath || 'none', meta: record.meta }, null, 2));
            } else {
                alert('Export completed but no backup record found.');
            }
        } catch (e) {
            console.error('Quick export failed', e);
            alert('Quick export failed');
        } finally { setIsExporting(false); }
    };

        return (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex flex-col gap-2">
                        <h1 className="text-3xl font-black text-[#231f20]">{t.welcomeAdmin}</h1>
                        <p className="text-gray-500 font-medium">{t.dataSummary}</p>
                    </div>

                    <div className="flex items-center gap-3">
                    <button onClick={handleExport} disabled={isExporting} className="px-4 py-2 bg-[#231f20] text-[#c68a53] rounded-lg font-bold shadow-sm hover:shadow-md">
                        {isExporting ? 'Exporting...' : t.exportJSON || 'Export JSON'}
                    </button>
                    <div className="ml-2">
                        {/* Import preview component */}
                        {/** ImportPreview is dynamically imported to keep admin bundle small */}
                        <React.Suspense fallback={<div className="text-sm text-gray-400">Loading...</div>}>
                            <ImportPreview onImported={(report) => { alert('Import applied. See console for report.'); console.log('Import report', report); }} />
                        </React.Suspense>
                    </div>
                    <div className="ml-4 w-56">
                        {exportProgress !== null ? (
                            <div className="space-y-2">
                                <div className="text-sm text-gray-500">Uploading backup</div>
                                <ProgressBar percent={exportProgress} height={8} />
                            </div>
                        ) : null}
                    </div>
                    <div className="ml-4">
                        <button onClick={() => setShowBackups(s => !s)} className="px-4 py-2 bg-white border rounded">{showBackups ? 'Hide Backups' : 'Show Backups'}</button>
                    </div>
                </div>
            </div>

            {showBackups && (
                <div className="mt-6">
                    <React.Suspense fallback={<div className="text-sm text-gray-400">Loading backups...</div>}>
                        <AdminBackups />
                    </React.Suspense>
                </div>
            )}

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

            {/* Recent Activity / Quick Tips */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-8 rounded-[30px] shadow-sm border border-gray-100">
                    <h3 className="font-bold text-lg mb-4 text-[#231f20]">{t.quickTips}</h3>
                    <ul className="space-y-3 text-sm text-gray-500">
                        <li className="flex items-center gap-2">• {t.tipAdd}</li>
                        <li className="flex items-center gap-2">• {t.tipEdit}</li>
                        <li className="flex items-center gap-2">• {t.tipSave}</li>
                    </ul>
                </div>

                {/* Export / Import */}
                <div className="bg-white p-8 rounded-[30px] shadow-sm border border-gray-100 flex flex-col gap-4">
                    <h3 className="font-bold text-lg mb-2 text-[#231f20]">Export / Import</h3>
                    <p className="text-gray-500 text-sm mb-4">Download a full JSON backup of your menu and profiles, or restore from a JSON file.</p>
                    <div className="flex items-center gap-3">
                        <button onClick={handleExport} disabled={isExporting || exportProgress !== null} className="flex items-center gap-2 px-4 py-3 bg-[#231f20] text-[#c68a53] rounded-xl font-bold disabled:opacity-60">
                            <Download /> Export JSON
                        </button>

                        <button onClick={handleQuickExport} disabled={isExporting || exportProgress !== null} className="flex items-center gap-2 px-4 py-3 bg-green-600 text-white rounded-xl font-bold disabled:opacity-60">
                            Quick Test Export
                        </button>

                        <label className="flex items-center gap-2 px-4 py-3 bg-gray-100 rounded-xl cursor-pointer">
                            <UploadCloud />
                            <input type="file" accept="application/json" onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (!f) return;
                                try {
                                    const raw = await f.text();
                                    const parsed = JSON.parse(raw);
                                    if (!parsed.items || !parsed.categories || !parsed.sections) {
                                        alert('Invalid JSON structure.');
                                        return;
                                    }
                                    if (!confirm('Restoring will replace current menu, categories, sections and profiles. Proceed?')) return;
                                    await menuService.restoreData({ items: parsed.items || [], categories: parsed.categories || [], sections: parsed.sections || [], profiles: parsed.profiles || [], roles: parsed.roles || [] });
                                    alert('Import completed.');
                                } catch (err) {
                                    console.error(err);
                                    alert('Import failed.');
                                }
                            }} style={{ display: 'none' }} />
                            Import JSON
                        </label>
                    </div>
                </div>
            </div>

            {/* Orders */}
            <div className="mt-6 bg-white p-6 rounded-[30px] shadow-sm border border-gray-100">
                <AdminOrders menuItems={items} />
            </div>
        </div>
    );
};

export default AdminDashboard;
