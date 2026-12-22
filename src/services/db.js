import seedDreams from '../data/somnio_seed.json';

const DB_NAME = 'somnio_remastered_db';
const DB_VERSION = 2; // Mantener compatibilidad con datos existentes
const STORE_NAME = 'dreams';

export function extractHashtags(text = '') {
  if (!text) return [];
  const regex = /#([a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+)/g;
  const matches = text.match(regex);
  if (!matches) return [];
  return Array.from(new Set(matches.map((m) => m.replace(/^#+/, '').trim()).filter(Boolean)));
}

export function cleanTagName(tag = '') {
  return String(tag).trim().replace(/^#+/, '').trim();
}

export function autoGenerateTitle(text = '') {
  if (!text) return 'Sueño sin título';
  const clean = text.replace(/^[#\s\n]+/, '').trim();
  const firstSentence = clean.split(/[\n.?!]/)[0].trim();
  if (firstSentence.length > 50) {
    return firstSentence.substring(0, 48) + '...';
  }
  return firstSentence || 'Recuerdo de sueño';
}

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp', { unique: false });
        store.createIndex('dreamType', 'dreamType', { unique: false });
        store.createIndex('mood', 'mood', { unique: false });
        store.createIndex('favorite', 'favorite', { unique: false });
        store.createIndex('pinned', 'pinned', { unique: false });
      }
    };

    request.onsuccess = (event) => {
      resolve(event.target.result);
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };
  });
}

// Lista de personajes comunes detectables en migraciones
const KNOWN_CHARACTERS = new Set([
  'Daniela', 'Vanessa', 'Carlos', 'Hugo', 'Nacho', 'Sandra', 'Chuy', 'Mamá', 'Papá',
  'Annie', 'Gaby', 'Sergio', 'Mary', 'Concha', 'Mica', 'Melissa', 'VictoriaP', 'VictoriaS',
  'América', 'Cecilia', 'Fernando', 'Alejandra', 'Gabriel', 'Maggie', 'Rosa', 'Iván', 'Juan', 'David'
]);

export const dbService = {
  async init() {
    const dreams = await this.getAllDreams();
    if (dreams.length === 0 && Array.isArray(seedDreams) && seedDreams.length > 0) {
      await this.importDreams(seedDreams, true);
    }
    return true;
  },

  async getAllDreams() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const list = (request.result || []).map((d) => ({
          ...d,
          tags: Array.isArray(d.tags) ? Array.from(new Set(d.tags.map(cleanTagName).filter(Boolean))) : [],
          characters: Array.isArray(d.characters) ? Array.from(new Set(d.characters.map((c) => String(c).trim()).filter(Boolean))) : []
        }));
        list.sort((a, b) => b.timestamp - a.timestamp);
        resolve(list);
      };

      request.onerror = () => reject(request.error);
    });
  },

  async getDreamById(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },

  async saveDream(dreamData) {
    const db = await openDB();
    const now = Math.floor(Date.now() / 1000);
    const timestamp = dreamData.timestamp || now;
    const dateObj = new Date(timestamp * 1000);

    const extractedTags = extractHashtags(dreamData.text || '');
    const userTags = Array.isArray(dreamData.tags) ? dreamData.tags : [];
    const allTags = Array.from(new Set([...userTags, ...extractedTags].map(cleanTagName).filter(Boolean)));

    const userCharacters = Array.isArray(dreamData.characters)
      ? Array.from(new Set(dreamData.characters.map((c) => String(c).trim()).filter(Boolean)))
      : [];

    let dreamType = dreamData.dreamType || 'normal';
    if (dreamType === 'normal') {
      const lowerTags = allTags.map((t) => t.toLowerCase());
      if (lowerTags.includes('lúcido') || lowerTags.includes('lucido') || lowerTags.includes('lucidez')) {
        dreamType = 'lucid';
      } else if (lowerTags.includes('pesadilla') || lowerTags.includes('muerte') || lowerTags.includes('terror')) {
        dreamType = 'nightmare';
      } else if (lowerTags.includes('astral')) {
        dreamType = 'astral';
      } else if (lowerTags.includes('falsod')) {
        dreamType = 'false_awakening';
      }
    }

    const dream = {
      id: dreamData.id || `dream_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      title: dreamData.title?.trim() || autoGenerateTitle(dreamData.text),
      text: dreamData.text || '',
      timestamp,
      date: dateObj.toISOString(),
      tags: allTags,
      characters: userCharacters,
      lucidity: Number(dreamData.lucidity) || (dreamType === 'lucid' ? 4 : 1),
      clarity: Number(dreamData.clarity) || 3,
      mood: dreamData.mood || 'neutral',
      dreamType,
      favorite: Boolean(dreamData.favorite),
      pinned: Boolean(dreamData.pinned),
      updatedAt: now
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.put(dream);

      request.onsuccess = () => resolve(dream);
      request.onerror = () => reject(request.error);
    });
  },

  async deleteDream(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  },

  async toggleFavorite(id) {
    const dream = await this.getDreamById(id);
    if (!dream) return null;
    dream.favorite = !dream.favorite;
    return await this.saveDream(dream);
  },

  async togglePin(id) {
    const dream = await this.getDreamById(id);
    if (!dream) return null;
    dream.pinned = !dream.pinned;
    return await this.saveDream(dream);
  },

  async importDreams(rawArray, isInitialSeed = false) {
    if (!Array.isArray(rawArray)) return { imported: 0, failed: 0 };
    const db = await openDB();
    let imported = 0;
    let failed = 0;

    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);

    for (let i = 0; i < rawArray.length; i++) {
      const item = rawArray[i];
      try {
        let ts = item.timestamp;
        if (!ts) {
          ts = Math.floor(Date.now() / 1000);
        } else if (ts > 10000000000) {
          ts = Math.floor(ts / 1000);
        }

        const dateObj = new Date(ts * 1000);
        const userTags = Array.isArray(item.tags) ? item.tags : [];
        const extracted = extractHashtags(item.text || '');
        const combinedTags = Array.from(new Set([...userTags, ...extracted].map(cleanTagName).filter(Boolean)));

        const explicitChars = Array.isArray(item.characters) ? item.characters : [];
        const inferredChars = combinedTags.filter((t) => KNOWN_CHARACTERS.has(t));
        const finalCharacters = Array.from(new Set([...explicitChars, ...inferredChars]));

        let dreamType = item.dreamType || 'normal';
        const lowerTags = combinedTags.map((t) => t.toLowerCase());
        if (lowerTags.includes('lúcido') || lowerTags.includes('lucido') || lowerTags.includes('lucidez')) {
          dreamType = 'lucid';
        } else if (lowerTags.includes('pesadilla') || lowerTags.includes('muerte')) {
          dreamType = 'nightmare';
        } else if (lowerTags.includes('astral')) {
          dreamType = 'astral';
        } else if (lowerTags.includes('falsod')) {
          dreamType = 'false_awakening';
        }

        const dream = {
          id: item.id || `dream_${ts}_${i}`,
          title: item.title?.trim() || autoGenerateTitle(item.text),
          text: item.text || '',
          timestamp: ts,
          date: dateObj.toISOString(),
          tags: combinedTags,
          characters: finalCharacters,
          lucidity: Number(item.lucidity) || (dreamType === 'lucid' ? 4 : 1),
          clarity: Number(item.clarity) || 3,
          mood: item.mood || 'neutral',
          dreamType,
          favorite: Boolean(item.favorite),
          pinned: Boolean(item.pinned),
          updatedAt: ts
        };

        store.put(dream);
        imported++;
      } catch (err) {
        failed++;
      }
    }

    return new Promise((resolve) => {
      tx.oncomplete = () => resolve({ imported, failed });
      tx.onerror = () => resolve({ imported, failed });
    });
  },

  async clearAll() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.clear();
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  },

  // Exportadores
  async exportOriginalSomnioJSON() {
    const dreams = await this.getAllDreams();
    const mapped = dreams.map((d) => ({
      tags: Array.from(new Set([...(d.tags || []), ...(d.characters || [])])),
      text: d.text || '',
      timestamp: d.timestamp
    }));
    return JSON.stringify(mapped, null, 2);
  },

  async exportFullJSON() {
    const dreams = await this.getAllDreams();
    return JSON.stringify(dreams, null, 2);
  },

  async exportMarkdown() {
    const dreams = await this.getAllDreams();
    let md = `# Somnio — Diario de Sueños (${dreams.length} sueños)\n\nExportado el: ${new Date().toLocaleDateString('es-ES')}\n\n---\n\n`;

    dreams.forEach((d, idx) => {
      const dateStr = new Date(d.timestamp * 1000).toLocaleString('es-ES', {
        dateStyle: 'full',
        timeStyle: 'short'
      });
      md += `## ${idx + 1}. ${d.title}\n\n`;
      md += `- **Fecha:** ${dateStr}\n`;
      md += `- **Tipo:** ${d.dreamType} | **Lucidez:** ${d.lucidity}/5 | **Claridad:** ${d.clarity}/5\n`;
      if (d.characters?.length > 0) {
        md += `- **Personajes:** ${d.characters.join(', ')}\n`;
      }
      if (d.tags?.length > 0) {
        md += `- **Etiquetas:** ${d.tags.join(', ')}\n`;
      }
      md += `\n${d.text}\n\n---\n\n`;
    });

    return md;
  }
};
