
export interface StoredImage {
    id: string;
    data: string; // Base64 string
    name: string;
    type: string;
    createdAt: number;
}

import { db } from '../firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy } from 'firebase/firestore';

export interface StoredImage {
    id: string;
    data: string; // Base64 string
    name: string;
    type: string;
    createdAt: number;
}

class DBService {
    private collectionName = 'images';

    async saveImage(file: File): Promise<StoredImage> {
        return new Promise((resolve, reject) => {
            // Validate size (approx 1MB limit for Firestore doc)
            if (file.size > 1000000) { // ~1MB hard limit
                reject(new Error("Image too large. Please use images under 1MB (or let the auto-compressor handle it)."));
                return;
            }

            const reader = new FileReader();
            reader.onload = async () => {
                const base64 = reader.result as string;
                const newImg = {
                    data: base64,
                    name: file.name,
                    type: file.type,
                    createdAt: Date.now()
                };

                try {
                    const docRef = await addDoc(collection(db, this.collectionName), newImg);
                    resolve({ id: docRef.id, ...newImg });
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(file);
        });
    }

    async getAllImages(): Promise<StoredImage[]> {
        const q = query(collection(db, this.collectionName), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StoredImage));
    }

    async deleteImage(id: string): Promise<void> {
        await deleteDoc(doc(db, this.collectionName, id));
    }
}

export const dbService = new DBService();
