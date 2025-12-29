import {
    collection,
    onSnapshot,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    getDocs,
    writeBatch
} from 'firebase/firestore';
import { db } from '../firebase';
import { MenuItem, Category, Section, Profile, Role } from '../types';
import { INITIAL_MENU_ITEMS, CATEGORIES, INITIAL_SECTIONS, INITIAL_ROLES } from '../constants';

const ITEMS_COL = 'menuItems';
const CATS_COL = 'categories';
const SECTS_COL = 'sections';

export const menuService = {
    // --- SUBSCRIPTIONS (Real-time) ---
    subscribeToItems: (callback: (_items: MenuItem[]) => void) => {
        return onSnapshot(collection(db, ITEMS_COL), (snapshot) => {
            const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as MenuItem));
            // Sort by order ascending, then by id if order is missing
            items.sort((a, b) => (a.order || 0) - (b.order || 0));
            callback(items);
        });
    },

    subscribeToCategories: (callback: (_cats: Category[]) => void) => {
        return onSnapshot(collection(db, CATS_COL), (snapshot) => {
            const cats = snapshot.docs.map(doc => ({ ...doc.data() } as Category));
            // Sort by order
            cats.sort((a, b) => (a.order || 0) - (b.order || 0));
            callback(cats);
        });
    },

    subscribeToSections: (callback: (_secs: Section[]) => void) => {
        return onSnapshot(collection(db, SECTS_COL), (snapshot) => {
            const secs = snapshot.docs.map(doc => ({ ...doc.data() } as Section));
            // Sort by 'order' property ascending
            secs.sort((a, b) => (a.order || 0) - (b.order || 0));
            callback(secs);
        });
    },

    subscribeToProfiles: (callback: (_profiles: Profile[]) => void) => {
        return onSnapshot(collection(db, 'profiles'), (snapshot) => {
            const profiles = snapshot.docs.map(doc => ({ ...doc.data() } as Profile));
            profiles.sort((a, b) => (a.order || 0) - (b.order || 0));
            callback(profiles);
        });
    },

    subscribeToRoles: (callback: (_roles: Role[]) => void) => {
        return onSnapshot(collection(db, 'roles'), (snapshot) => {
            const roles = snapshot.docs.map(doc => ({ ...doc.data() } as Role));
            roles.sort((a, b) => (a.order || 0) - (b.order || 0));
            callback(roles);
        });
    },

    // --- ON-DEMAND FETCH HELPERS ---
    fetchItems: async (): Promise<MenuItem[]> => {
        const snapshot = await getDocs(collection(db, ITEMS_COL));
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as MenuItem));
        items.sort((a, b) => (a.order || 0) - (b.order || 0));
        return items;
    },

    fetchCategories: async (): Promise<Category[]> => {
        const snapshot = await getDocs(collection(db, CATS_COL));
        const cats = snapshot.docs.map(doc => ({ ...doc.data() } as Category));
        cats.sort((a, b) => (a.order || 0) - (b.order || 0));
        return cats;
    },

    fetchSections: async (): Promise<Section[]> => {
        const snapshot = await getDocs(collection(db, SECTS_COL));
        const secs = snapshot.docs.map(doc => ({ ...doc.data() } as Section));
        secs.sort((a, b) => (a.order || 0) - (b.order || 0));
        return secs;
    },

    fetchProfiles: async (): Promise<Profile[]> => {
        const snapshot = await getDocs(collection(db, 'profiles'));
        const profiles = snapshot.docs.map(doc => ({ ...doc.data() } as Profile));
        profiles.sort((a, b) => (a.order || 0) - (b.order || 0));
        return profiles;
    },

    fetchRoles: async (): Promise<Role[]> => {
        const snapshot = await getDocs(collection(db, 'roles'));
        const roles = snapshot.docs.map(doc => ({ ...doc.data() } as Role));
        roles.sort((a, b) => (a.order || 0) - (b.order || 0));
        return roles;
    },

    // --- ACTIONS ---

    // Items
    addItem: async (item: MenuItem) => {
        const snapshot = await getDocs(collection(db, ITEMS_COL));
        const order = snapshot.size; // Append to end
        const docRef = await addDoc(collection(db, ITEMS_COL), { ...item, order });
        // Notify listeners about change
        try { window.dispatchEvent(new CustomEvent('mazin:update', { detail: { collection: ITEMS_COL, id: docRef.id, action: 'add' } })); } catch (e) { console.warn('mazin:update dispatch failed', e); }
    },

    updateItem: async (id: number | string, data: Partial<MenuItem>) => {
        // We need to find the doc reference. Since we are using `id` inside the fields, not as the doc key:
        // This is inefficient. Ideally we use the doc ID. 
        // BUT we have numeric IDs currently.
        // Let's do a query to find the doc with this 'id'.
        // NOTE: For better performance, we should migrate to using docID = item.id (if unique).
        const snapshot = await getDocs(collection(db, ITEMS_COL));
        // Better:
        const docToUpdate = snapshot.docs.find(d => d.data().id === id);
        if (docToUpdate) {
            await updateDoc(doc(db, ITEMS_COL, docToUpdate.id), data);
            try { window.dispatchEvent(new CustomEvent('mazin:update', { detail: { collection: ITEMS_COL, id: docToUpdate.id, action: 'update' } })); } catch (e) { console.warn('mazin:update dispatch failed', e); }
        }
    },

    deleteItem: async (id: number) => {
        const snapshot = await getDocs(collection(db, ITEMS_COL));
        const docToDelete = snapshot.docs.find(d => d.data().id === id);
        if (docToDelete) {
            await deleteDoc(doc(db, ITEMS_COL, docToDelete.id));
            try { window.dispatchEvent(new CustomEvent('mazin:update', { detail: { collection: ITEMS_COL, id: docToDelete.id, action: 'delete' } })); } catch (e) { console.warn('mazin:update dispatch failed', e); }
        }
    },

    // Categories
    addCategory: async (cat: Category) => {
        const snapshot = await getDocs(collection(db, CATS_COL));
        const order = snapshot.size; // Append to end
        await addDoc(collection(db, CATS_COL), { ...cat, order });
    },
    updateCategory: async (id: string, data: Partial<Category>) => {
        const snapshot = await getDocs(collection(db, CATS_COL));
        const d = snapshot.docs.find(doc => doc.data().id === id);
        if (d) { await updateDoc(doc(db, CATS_COL, d.id), data); try { window.dispatchEvent(new CustomEvent('mazin:update', { detail: { collection: CATS_COL, id: d.id, action: 'update' } })); } catch (e) { console.warn('mazin:update dispatch failed', e); } }
    },
    deleteCategory: async (id: string) => {
        const snapshot = await getDocs(collection(db, CATS_COL));
        const d = snapshot.docs.find(doc => doc.data().id === id);
        if (d) { await deleteDoc(doc(db, CATS_COL, d.id)); try { window.dispatchEvent(new CustomEvent('mazin:update', { detail: { collection: CATS_COL, id: d.id, action: 'delete' } })); } catch (e) { console.warn('mazin:update dispatch failed', e); } }
    },

    // Sections
    addSection: async (sec: Section) => {
        const snapshot = await getDocs(collection(db, SECTS_COL));
        const order = snapshot.size; // Simple way to append to end
        await addDoc(collection(db, SECTS_COL), { ...sec, order });
    },
    updateSection: async (id: string, data: Partial<Section>) => {
        const snapshot = await getDocs(collection(db, SECTS_COL));
        const d = snapshot.docs.find(doc => doc.data().id === id);
        if (d) { await updateDoc(doc(db, SECTS_COL, d.id), data); try { window.dispatchEvent(new CustomEvent('mazin:update', { detail: { collection: SECTS_COL, id: d.id, action: 'update' } })); } catch (e) { console.warn('mazin:update dispatch failed', e); } }
    },
    deleteSection: async (id: string) => {
        const snapshot = await getDocs(collection(db, SECTS_COL));
        const d = snapshot.docs.find(doc => doc.data().id === id);
        if (d) await deleteDoc(doc(db, SECTS_COL, d.id));
    },

    // --- PROFILES ---
    addProfile: async (profile: Profile) => {
        const snapshot = await getDocs(collection(db, 'profiles'));
        const order = snapshot.size;
        await addDoc(collection(db, 'profiles'), { ...profile, order });
    },
    updateProfile: async (id: string, data: Partial<Profile>) => {
        const snapshot = await getDocs(collection(db, 'profiles'));
        const d = snapshot.docs.find(doc => doc.data().id === id);
        if (d) await updateDoc(doc(db, 'profiles', d.id), data);
    },
    deleteProfile: async (id: string) => {
        const snapshot = await getDocs(collection(db, 'profiles'));
        const d = snapshot.docs.find(doc => doc.data().id === id);
        if (d) await deleteDoc(doc(db, 'profiles', d.id));
    },

    // --- ROLES ---
    addRole: async (role: Role) => {
        const snapshot = await getDocs(collection(db, 'roles'));
        const order = snapshot.size;
        await addDoc(collection(db, 'roles'), { ...role, order });
    },
    updateRole: async (id: string, data: Partial<Role>) => {
        const snapshot = await getDocs(collection(db, 'roles'));
        const d = snapshot.docs.find(doc => doc.data().id === id);
        if (d) await updateDoc(doc(db, 'roles', d.id), data);
    },
    deleteRole: async (id: string) => {
        const snapshot = await getDocs(collection(db, 'roles'));
        const d = snapshot.docs.find(doc => doc.data().id === id);
        if (d) await deleteDoc(doc(db, 'roles', d.id));
    },

    // --- INITIALIZATION ---
    // --- INITIALIZATION & SYNC ---
    initializeData: async () => {
        try {
            // First, run deduplication to fix any "double buttons" issues
            console.log("Checking for duplicates...");
            await menuService.deduplicateData();

            const snapshot = await getDocs(collection(db, ITEMS_COL));
            if (snapshot.empty) {
                console.log("Database empty. Seeding data...");
                await menuService.syncWithConstants();
            } else {
                console.log("Database already initialized.");
            }
        } catch (error) {
            console.error("Error initializing data:", error);
        }
    },

    deduplicateData: async () => {
        console.log("Starting Aggressive Deduplication...");
        const batch = writeBatch(db);
        let operationsCount = 0;

        // Re-implementing with a Set to track deletions to avoid double-delete
        const deletedDocIds = new Set<string>();

        const performClean = async (colName: string) => {
            const snapshot = await getDocs(collection(db, colName));
            if (snapshot.empty) return;
            const docs = snapshot.docs.map(d => ({ docId: d.id, ...d.data() }));

            // 1. Group by internal ID
            const byId: Record<string, any[]> = {};
            docs.forEach((d: any) => {
                if (d.id) {
                    if (!byId[d.id]) byId[d.id] = [];
                    byId[d.id].push(d);
                }
            });

            for (const k in byId) {
                const g = byId[k];
                if (g.length > 1) {
                    // Keep first, delete others
                    for (let i = 1; i < g.length; i++) {
                        if (!deletedDocIds.has(g[i].docId)) {
                            batch.delete(doc(db, colName, g[i].docId));
                            deletedDocIds.add(g[i].docId);
                            operationsCount++;
                        }
                    }
                }
            }

            // 2. Group by Content (Name + Parent) with Normalization
            const byContent: Record<string, any[]> = {};
            docs.forEach((d: any) => {
                if (deletedDocIds.has(d.docId)) return; // Skip already deleted

                // Helper to normalize strings
                const clean = (s: any) => String(s || '').trim().toLowerCase();

                const name = clean(d.translations?.en || d.name);
                if (!name) return;

                let key = '';
                if (colName === 'categories') {
                    key = `${d.sectionId}_${name}`;
                } else if (colName === 'menuItems') {
                    key = `${d.categoryId}_${name}`;
                } else if (colName === 'sections') {
                    key = `SECTION_${name}`;
                } else {
                    key = `${colName}_${name}`;
                }

                if (!byContent[key]) byContent[key] = [];
                byContent[key].push(d);
            });

            for (const k in byContent) {
                const g = byContent[k];
                if (g.length > 1) {
                    console.log(`[Content Match] Deleting ${g.length - 1} duplicates for ${k}`);
                    // Sort by complexity/length to keep the best one
                    g.sort((a, b) => Object.keys(b).length - Object.keys(a).length);

                    for (let i = 1; i < g.length; i++) {
                        if (!deletedDocIds.has(g[i].docId)) {
                            batch.delete(doc(db, colName, g[i].docId));
                            deletedDocIds.add(g[i].docId);
                            operationsCount++;
                        }
                    }
                }
            }
        };

        await performClean(SECTS_COL);
        await performClean(CATS_COL);
        await performClean(ITEMS_COL);
        await performClean('roles');
        await performClean('profiles');

        if (operationsCount > 0) {
            await batch.commit();
            console.log(`Deduplication committed. Removed ${operationsCount} items.`);
        } else {
            console.log("No duplicates found.");
        }
    },

    syncWithConstants: async () => {
        console.log("Starting Database Sync & Cleanup...");
        const batch = writeBatch(db);
        let operationsCount = 0;

        // Helper to deduplicate and sync collection
        const syncCollection = async (
            colName: string,
            initialData: any[],
            idField: string = 'id'
        ) => {
            const snapshot = await getDocs(collection(db, colName));
            const docs = snapshot.docs.map(d => ({ docId: d.id, ...d.data() }));

            // 1. Group by ID to find duplicates
            const groups: Record<string, any[]> = {};
            docs.forEach((d: any) => {
                const key = d[idField];
                if (!groups[key]) groups[key] = [];
                groups[key].push(d);
            });

            // 2. Process each defined item in initialData
            for (const item of initialData) {
                const key = item[idField];
                const existing = groups[key];

                if (existing && existing.length > 0) {
                    // Update the first one
                    const first = existing[0];
                    const docRef = doc(db, colName, first.docId);

                    // Only update if changed (naive check or just force update to ensure latest translations)
                    // We force update to ensure translation fixes are applied
                    batch.update(docRef, item);
                    operationsCount++;

                    // Delete duplicates
                    for (let i = 1; i < existing.length; i++) {
                        const dupRef = doc(db, colName, existing[i].docId);
                        batch.delete(dupRef);
                        operationsCount++;
                    }

                    // Remove from groups so we know we handled it
                    delete groups[key];
                } else {
                    // Create new
                    const newDocRef = doc(collection(db, colName));
                    batch.set(newDocRef, item);
                    operationsCount++;
                }

                if (operationsCount >= 450) {
                    await batch.commit();
                    operationsCount = 0;
                }
            }

            // Optional: Delete items in DB that are NOT in initialData?
            // For now, we will NOT delete undefined items to avoid losing user-added data.
            // But for 'Main' and 'Sweets' duplication, the above deduplication handles it.
        };

        await syncCollection(SECTS_COL, INITIAL_SECTIONS);
        await syncCollection(CATS_COL, CATEGORIES);
        await syncCollection(ITEMS_COL, INITIAL_MENU_ITEMS);
        await syncCollection('roles', INITIAL_ROLES);

        if (operationsCount > 0) {
            await batch.commit();
        }
        console.log("Database Sync & Cleanup Completed!");
    },

    // --- RESTORE ---
    restoreData: async (data: { items: MenuItem[], categories: Category[], sections: Section[], profiles: Profile[], roles?: Role[] }) => {
        // Simpler approach: Delete all first (in chunks), then Add all (in chunks).

        const deleteCollection = async (colName: string) => {
            const snapshot = await getDocs(collection(db, colName));
            const chunks = [];
            let currentBatch = writeBatch(db);
            let counter = 0;

            for (const d of snapshot.docs) {
                currentBatch.delete(doc(db, colName, d.id));
                counter++;
                if (counter === 450) {
                    chunks.push(currentBatch.commit());
                    currentBatch = writeBatch(db);
                    counter = 0;
                }
            }
            if (counter > 0) chunks.push(currentBatch.commit());
            await Promise.all(chunks);
        };

        const addCollection = async (colName: string, items: any[]) => {
            const chunks = [];
            let currentBatch = writeBatch(db);
            let counter = 0;

            for (const item of items) {
                const newRef = doc(collection(db, colName));
                currentBatch.set(newRef, item);
                counter++;
                if (counter === 450) {
                    chunks.push(currentBatch.commit());
                    currentBatch = writeBatch(db);
                    counter = 0;
                }
            }
            if (counter > 0) chunks.push(currentBatch.commit());
            await Promise.all(chunks);
        };

        await deleteCollection(ITEMS_COL);
        await deleteCollection(CATS_COL);
        await deleteCollection(SECTS_COL);
        await deleteCollection('profiles');
        await deleteCollection('roles');

        await addCollection(SECTS_COL, data.sections);
        await addCollection(CATS_COL, data.categories);
        await addCollection(ITEMS_COL, data.items);
        if (data.profiles) await addCollection('profiles', data.profiles);
        if (data.roles) await addCollection('roles', data.roles);
    }
};
// Backwards-compatible named exports for tests and direct imports
export const subscribeToItems = menuService.subscribeToItems;
export const fetchItems = menuService.fetchItems;
export const subscribeToCategories = menuService.subscribeToCategories;
export const fetchCategories = menuService.fetchCategories;