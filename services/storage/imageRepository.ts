
import COS from 'cos-js-sdk-v5';
import { IImageRepository, IProjectRepository, FullProjectState } from "../../types";

const DB_NAME = 'GridCineStorage_v2';
const PROJECT_STORE_NAME = 'projects';
const IMAGE_STORE_NAME = 'images'; // New store for local binary assets
const DB_VERSION = 2; // Bump version for schema upgrade

/**
 * 腾讯云 COS 配置
 */
const COS_CONFIG = {
  Bucket: 'huachi-1301580439',
  Region: 'ap-chengdu',
  SecretId: process.env.COS_SECRET_ID || '', 
  SecretKey: process.env.COS_SECRET_KEY || '',
  BaseUrl: 'https://image.huachi.online',
  PathPrefix: 'hcServer/GCDir'
};

const cosClient = new COS({
    SecretId: COS_CONFIG.SecretId,
    SecretKey: COS_CONFIG.SecretKey,
});

class CloudRepository implements IImageRepository, IProjectRepository {
  private dbPromise: Promise<IDBDatabase>;

  constructor() {
    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(PROJECT_STORE_NAME)) {
          db.createObjectStore(PROJECT_STORE_NAME); 
        }
        if (!db.objectStoreNames.contains(IMAGE_STORE_NAME)) {
          db.createObjectStore(IMAGE_STORE_NAME); 
        }
      };
    });
  }

  /**
   * 将 Blob 上传至腾讯云 COS 或本地 IndexedDB
   * Returns: URL (cloud) or Key (local)
   */
  async save(blob: Blob): Promise<string> {
    // 1. Try Cloud Upload if credentials exist
    if (COS_CONFIG.SecretId && COS_CONFIG.SecretKey) {
        const isVideo = blob.type.startsWith('video/');
        const typeFolder = isVideo ? 'video' : 'image';
        
        const timestamp = Date.now();
        const uuidPrefix = crypto.randomUUID().split('-')[0];
        const extension = blob.type.split('/')[1] || (isVideo ? 'mp4' : 'png');
        
        const date = new Date();
        const datePath = `${date.getFullYear()}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')}`;
        
        const filename = `${timestamp}_${uuidPrefix}.${extension}`;
        const fullPath = `${COS_CONFIG.PathPrefix}/${typeFolder}/${datePath}/${filename}`;

        return new Promise((resolve, reject) => {
          cosClient.putObject({
            Bucket: COS_CONFIG.Bucket,
            Region: COS_CONFIG.Region,
            Key: fullPath,
            Body: blob
          }, (err) => {
            if (err) {
                console.warn("[Storage] Cloud upload failed, falling back to local.", err);
                this.saveLocal(blob).then(resolve).catch(reject);
            } else {
                resolve(`${COS_CONFIG.BaseUrl}/${fullPath}`);
            }
          });
        });
    }

    // 2. Fallback to Local IndexedDB
    return this.saveLocal(blob);
  }

  /**
   * Helper to save to IndexedDB
   */
  private async saveLocal(blob: Blob): Promise<string> {
      const uuid = crypto.randomUUID();
      const key = `local_img_${uuid}`;
      const db = await this.dbPromise;
      return new Promise((resolve, reject) => {
          const tx = db.transaction(IMAGE_STORE_NAME, 'readwrite');
          const store = tx.objectStore(IMAGE_STORE_NAME);
          store.put(blob, key);
          tx.oncomplete = () => resolve(key);
          tx.onerror = () => reject(tx.error);
      });
  }

  /**
   * Load Blob from Storage (Local IDB or Cloud URL)
   * Returns a Blob object regardless of source.
   */
  async load(key: string): Promise<Blob | null> {
    if (!key) return null;

    // 1. Local IDB
    if (key.startsWith('local_img_')) {
        const db = await this.dbPromise;
        return new Promise((resolve, reject) => {
            const tx = db.transaction(IMAGE_STORE_NAME, 'readonly');
            const store = tx.objectStore(IMAGE_STORE_NAME);
            const req = store.get(key);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
    }

    // 2. Remote URL or Blob URL (Fetch it to get Blob)
    if (key.startsWith('http') || key.startsWith('blob:')) {
        try {
            const res = await fetch(key);
            if (!res.ok) throw new Error(`Failed to fetch ${key}`);
            return await res.blob();
        } catch (e) {
            console.error("[Storage] Failed to load remote resource:", key, e);
            return null;
        }
    }

    return null;
  }

  /**
   * Delete object
   */
  async delete(key: string): Promise<void> {
    if (!key) return;

    if (key.startsWith('local_img_')) {
        const db = await this.dbPromise;
        return new Promise((resolve, reject) => {
            const tx = db.transaction(IMAGE_STORE_NAME, 'readwrite');
            const store = tx.objectStore(IMAGE_STORE_NAME);
            const req = store.delete(key);
            req.onsuccess = () => resolve();
            req.onerror = () => reject(req.error);
        });
    }

    if (key.startsWith(COS_CONFIG.BaseUrl) && COS_CONFIG.SecretId) {
        const relativeKey = key.replace(`${COS_CONFIG.BaseUrl}/`, '');
        return new Promise((resolve, reject) => {
          cosClient.deleteObject({
            Bucket: COS_CONFIG.Bucket,
            Region: COS_CONFIG.Region,
            Key: relativeKey
          }, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
    }
  }

  // --- Project State Methods (LocalStorage / IndexedDB Proxy) ---

  async saveProjectState(id: string, state: FullProjectState): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(PROJECT_STORE_NAME, 'readwrite');
      const store = transaction.objectStore(PROJECT_STORE_NAME);
      const request = store.put(state, id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async loadProjectState(id: string): Promise<FullProjectState | null> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(PROJECT_STORE_NAME, 'readonly');
      const store = transaction.objectStore(PROJECT_STORE_NAME);
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteProjectState(id: string): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(PROJECT_STORE_NAME, 'readwrite');
      const store = transaction.objectStore(PROJECT_STORE_NAME);
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
}

export const imageRepository = new CloudRepository();

export function base64ToBlob(base64: string): Blob {
  try {
    const arr = base64.split(',');
    if (arr.length < 2) throw new Error("MALFORMED_BASE64: Missing data segment.");
    
    const mimeMatch = arr[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/png';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  } catch (e: any) {
    console.error("[Storage] base64ToBlob failed:", e);
    throw new Error(`BLOB_CONVERSION_ERROR: ${e.message}`);
  }
}
