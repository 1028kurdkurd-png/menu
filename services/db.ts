
export interface StoredImage {
    id: string;
    data: string; // Base64 string
    name: string;
    type: string;
    createdAt: number;
}

class DBService {
    private dbName = 'MazinKetoDB';
    private dbVersion = 1;
    private db: IDBDatabase | null = null;

    constructor() {
        this.init();
    }

    private async init(): Promise<void> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;
                if (!db.objectStoreNames.contains('images')) {
                    db.createObjectStore('images', { keyPath: 'id' });
                }
            };
        });
    }

    private async ensureInit(): Promise<void> {
        if (!this.db) await this.init();
    }

    async saveImage(file: File): Promise<StoredImage> {
        await this.ensureInit();
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = async () => {
                const base64 = reader.result as string;
                const image: StoredImage = {
                    id: crypto.randomUUID(),
                    data: base64,
                    name: file.name,
                    type: file.type,
                    createdAt: Date.now()
                };

                const tx = this.db!.transaction('images', 'readwrite');
                const store = tx.objectStore('images');
                const request = store.add(image);

                request.onsuccess = () => resolve(image);
                request.onerror = () => reject(request.error);
            };
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(file);
        });
    }

    async getAllImages(): Promise<StoredImage[]> {
        await this.ensureInit();
        return new Promise((resolve, reject) => {
            const tx = this.db!.transaction('images', 'readonly');
            const store = tx.objectStore('images');
            const request = store.getAll();

            request.onsuccess = () => {
                // Sort by newest first
                const results = request.result as StoredImage[];
                resolve(results.sort((a, b) => b.createdAt - a.createdAt));
            };
            request.onerror = () => reject(request.error);
        });
    }

    async deleteImage(id: string): Promise<void> {
        await this.ensureInit();
        return new Promise((resolve, reject) => {
            const tx = this.db!.transaction('images', 'readwrite');
            const store = tx.objectStore('images');
            const request = store.delete(id);

            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }
}

export const dbService = new DBService();
