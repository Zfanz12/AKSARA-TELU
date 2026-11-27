// Service status aktivitas komunitas mahasiswa (beranda setelah login).
// Backend: POST /status { text }, GET /status, DELETE /status/:id
import { api, USE_API } from './api';

const delay = (v, ms = 250) => new Promise((r) => setTimeout(() => r(v), ms));

// Demo store di localStorage jika suatu saat tidak memakai API
const DEMO_STATUSES_KEY = 'aksara.demoStatuses';
function getDemoStatuses() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_STATUSES_KEY)) || [];
  } catch {
    return [];
  }
}
function saveDemoStatuses(list) {
  try {
    localStorage.setItem(DEMO_STATUSES_KEY, JSON.stringify(list));
  } catch {
    /* localStorage tidak tersedia */
  }
}

/** Mengambil daftar status komunitas terbaru */
export async function listStatuses(limit = 50) {
  if (!USE_API) {
    return delay(getDemoStatuses());
  }
  const res = await api('/status', { query: { limit } });
  return res.data || [];
}

/** Membagikan status baru */
export async function createStatus(text, options = {}) {
  if (!USE_API) {
    const item = {
      id: Date.now(),
      text,
      konten: text,
      created_at: new Date().toISOString(),
      author: { name: 'Saya' },
      ...options,
    };
    saveDemoStatuses([item, ...getDemoStatuses()]);
    return delay({ data: item });
  }
  return api('/status', {
    method: 'POST',
    auth: true,
    body: { text, ...options },
  });
}

/** Menghapus status */
export async function deleteStatus(id) {
  if (!USE_API) {
    saveDemoStatuses(getDemoStatuses().filter((s) => s.id !== id));
    return delay({ success: true });
  }
  return api(`/status/${id}`, {
    method: 'DELETE',
    auth: true,
  });
}

