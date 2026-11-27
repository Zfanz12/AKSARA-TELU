import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { setBookmark } from '../services/resources';
import { setArticleBookmark } from '../services/insights';

/**
 * State bookmark untuk resource / artikel:
 * - Pembaruan UI langsung 0ms (optimistic, tanpa delay atau freeze)
 * - Trailing queue/sync ke server di background
 * - Mendukung klik berulang cepat (toggle berkali-kali seketika)
 */
export default function useBookmark(id, initial, onChange, type = 'resource') {
  const [saved, setSaved] = useState(Boolean(initial));
  const savedRef = useRef(Boolean(initial));
  const inFlightRef = useRef(false);
  const targetSyncRef = useRef(null);
  const timerRef = useRef(null);
  const user = useAuth();
  const navigate = useNavigate();

  // Selaraskan state jika prop initial berubah dari luar
  useEffect(() => {
    savedRef.current = Boolean(initial);
    setSaved(Boolean(initial));
  }, [initial]);

  // Bersihkan timer saat unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const syncToServer = useCallback(async (target) => {
    inFlightRef.current = true;
    try {
      if (type === 'article') {
        await setArticleBookmark(id, target);
      } else {
        await setBookmark(id, target);
      }
    } catch (err) {
      console.warn(`Gagal sinkronisasi bookmark ${type} ke server:`, err);
      // Kembalikan ke state awal jika request gagal
      if (savedRef.current === target) {
        const revert = !target;
        savedRef.current = revert;
        setSaved(revert);
        onChange?.(revert);
      }
    } finally {
      inFlightRef.current = false;
      // Jika pengguna mengubah pilihan lagi saat request masih berjalan, sinkronkan state terbaru
      if (targetSyncRef.current !== null && targetSyncRef.current !== target) {
        const nextTarget = targetSyncRef.current;
        targetSyncRef.current = null;
        syncToServer(nextTarget);
      } else {
        targetSyncRef.current = null;
      }
    }
  }, [id, type, onChange]);

  const toggle = useCallback((e) => {
    if (e?.stopPropagation) e.stopPropagation();

    if (!user) {
      navigate('/login', {
        state: { from: window.location.pathname, notice: 'Masuk dulu untuk menyimpan ke koleksi.' },
      });
      return;
    }

    // 1. Pembaruan UI langsung 0ms — seketika aktif/non-aktif tanpa menunggu respons server
    const next = !savedRef.current;
    savedRef.current = next;
    setSaved(next);
    onChange?.(next);

    // 2. Trailing sync dengan debounce ringan (150ms) agar klik beruntun tidak membebani server
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      if (inFlightRef.current) {
        targetSyncRef.current = next;
      } else {
        syncToServer(next);
      }
    }, 150);
  }, [user, navigate, onChange, syncToServer]);

  return [saved, toggle];
}
