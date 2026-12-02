import { useState, useEffect } from 'react';

export function useStore(key, init) {
  const [v, set] = useState(() => { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init(); } catch (e) { return init(); } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }, [key, v]);
  return [v, set];
}
