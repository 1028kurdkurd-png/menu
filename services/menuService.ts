import {
    collection,
    onSnapshot,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    getDocs,
    writeBatch,
    query,
    orderBy
} from 'firebase/firestore';
import { db } from '../firebase';
import { MenuItem, Category, Section } from '../types';
import { INITIAL_MENU_ITEMS, CATEGORIES, INITIAL_SECTIONS } from '../constants';

const ITEMS_COL = 'menuItems';
const CATS_COL = 'categories';
const SECTS_COL = 'sections';

export const menuService = {
    // --- SUBSCRIPTIONS (Real-time) ---
    subscribeToItems: (callback: (items: MenuItem[]) => void) => {
        // Assuming we want consistent ordering, we might need an 'order' field or just sort client-side.
        // For now, let's just get them.
        return onSnapshot(collection(db, ITEMS_COL), (snapshot) => {
            const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as MenuItem));
            // Sort or filter if needed? For now return raw, client can sort.
            // BUT: 'id' in our types is `number` for items but string for Firestore IDs.
            // We should probably migrate our Item IDs to strings or keep a separate 'id' field vs docId.
            // Easiest is to cast doc.id to the Item 'id' if we want to keep using our types as-is, 
            // but our types say `id: number`.
            // Let's adjust: We will map Firestore doc.id to a `docId` property if needed, 
            // OR we just assume `id` in the object is what we use.
            // Let's prefer using the object's stored `id` for compatibility with existing code.
            callback(items);
        });
    },

    subscribeToCategories: (callback: (cats: Category[]) => void) => {
        return onSnapshot(collection(db, CATS_COL), (snapshot) => {
            const cats = snapshot.docs.map(doc => ({ ...doc.data() } as Category));
            callback(cats);
        });
    },

    subscribeToSections: (callback: (secs: Section[]) => void) => {
        return onSnapshot(collection(db, SECTS_COL), (snapshot) => {
            const secs = snapshot.docs.map(doc => ({ ...doc.data() } as Section));
            callback(secs);
        });
    },

    // --- ACTIONS ---

    // Items
    addItem: async (item: MenuItem) => {
        // We want to use our 'id' field as the identifier usually, or let Firebase gen one?
        // Let's use `addDoc` to generate an ID, but we also save the `id` field inside.
        await addDoc(collection(db, ITEMS_COL), item);
    },

    updateItem: async (id: number | string, data: Partial<MenuItem>) => {
        // We need to find the doc reference. Since we are using `id` inside the fields, not as the doc key:
        const q = query(collection(db, ITEMS_COL));
        // This is inefficient. Ideally we use the doc ID. 
        // BUT we have numeric IDs currently.
        // Let's do a query to find the doc with this 'id'.
        // NOTE: For better performance, we should migrate to using docID = item.id (if unique).
        // For now, let's query.
        const snapshot = await getDocs(query(collection(db, ITEMS_COL))); // Inefficient fetch all? 
        // Better:
        const docToUpdate = snapshot.docs.find(d => d.data().id === id);
        if (docToUpdate) {
            await updateDoc(doc(db, ITEMS_COL, docToUpdate.id), data);
        }
    },

    deleteItem: async (id: number) => {
        const snapshot = await getDocs(collection(db, ITEMS_COL));
        const docToDelete = snapshot.docs.find(d => d.data().id === id);
        if (docToDelete) {
            await deleteDoc(doc(db, ITEMS_COL, docToDelete.id));
        }
    },

    // Categories
    addCategory: async (cat: Category) => {
        await addDoc(collection(db, CATS_COL), cat);
    },
    updateCategory: async (id: string, data: Partial<Category>) => {
        const snapshot = await getDocs(collection(db, CATS_COL));
        const d = snapshot.docs.find(doc => doc.data().id === id);
        if (d) await updateDoc(doc(db, CATS_COL, d.id), data);
    },
    deleteCategory: async (id: string) => {
        const snapshot = await getDocs(collection(db, CATS_COL));
        const d = snapshot.docs.find(doc => doc.data().id === id);
        if (d) await deleteDoc(doc(db, CATS_COL, d.id));
    },

    // Sections
    addSection: async (sec: Section) => {
        await addDoc(collection(db, SECTS_COL), sec);
    },
    updateSection: async (id: string, data: Partial<Section>) => {
        const snapshot = await getDocs(collection(db, SECTS_COL));
        const d = snapshot.docs.find(doc => doc.data().id === id);
        if (d) await updateDoc(doc(db, SECTS_COL, d.id), data);
    },
    deleteSection: async (id: string) => {
        const snapshot = await getDocs(collection(db, SECTS_COL));
        const d = snapshot.docs.find(doc => doc.data().id === id);
        if (d) await deleteDoc(doc(db, SECTS_COL, d.id));
    },

    // --- INITIALIZATION ---
    initializeData: async () => {
        const itemsParams = await getDocs(collection(db, ITEMS_COL));
        if (itemsParams.empty) {
            console.log("Seeding Database...");
            const batch = writeBatch(db);

            INITIAL_MENU_ITEMS.forEach(item => {
                const docRef = doc(collection(db, ITEMS_COL));
                batch.set(docRef, item);
            });

            CATEGORIES.forEach(cat => {
                const docRef = doc(collection(db, CATS_COL));
                batch.set(docRef, cat);
            });

            INITIAL_SECTIONS.forEach(sec => {
                const docRef = doc(collection(db, SECTS_COL));
                batch.set(docRef, sec);
            });

            await batch.commit();
            console.log("Database seeded!");
        }
    }
};
