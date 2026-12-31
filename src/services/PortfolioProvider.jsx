import { useCallback, useEffect, useMemo, useState } from 'react';
import { seedPortfolio } from '../data/seed.js';
import { PortfolioContext } from './portfolioContext.js';
import {
  getSupabaseClient,
  hasSupabaseConfig,
  loadSupabasePortfolio,
  readLocalPortfolio,
  saveSupabasePortfolio,
  seedSnapshot,
  writeLocalPortfolio,
} from './portfolioStore.js';

const LOCAL_SESSION_KEY = 'ajinot-admin-unlocked';

export function PortfolioProvider({ children }) {
  const [portfolio, setPortfolio] = useState(seedPortfolio);
  const [loading, setLoading] = useState(true);
  const [modeError, setModeError] = useState('');
  const [session, setSession] = useState(null);
  const [supabase, setSupabase] = useState(null);
  const mode = hasSupabaseConfig ? 'supabase' : 'local';

  useEffect(() => {
    let active = true;
    let subscription;
    async function initialize() {
      try {
        if (mode === 'supabase') {
          const remoteClient = await getSupabaseClient();
          if (!active || !remoteClient) return;
          setSupabase(remoteClient);
          const auth = remoteClient.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
          subscription = auth.data.subscription;
          const sessionResult = await remoteClient.auth.getSession();
          if (sessionResult.error) throw sessionResult.error;
          if (active) setSession(sessionResult.data.session);
          const data = await loadSupabasePortfolio(remoteClient);
          if (active) {
            setPortfolio(data);
          }
        } else {
          let data = await readLocalPortfolio();
          if (!data) {
            data = seedSnapshot();
            await writeLocalPortfolio(data);
          }
          if (active) {
            setPortfolio(data);
            setSession(sessionStorage.getItem(LOCAL_SESSION_KEY) === 'true' ? { local: true } : null);
          }
        }
      } catch (error) {
        if (active) setModeError(error.message || 'Could not connect to the portfolio store.');
      } finally {
        if (active) setLoading(false);
      }
    }
    initialize();
    return () => { active = false; subscription?.unsubscribe(); };
  }, [mode]);

  const savePortfolio = useCallback(async (next) => {
    const snapshot = { ...next, _revision: portfolio._revision || null };
    if (mode === 'supabase' && supabase) {
      snapshot._revision = await saveSupabasePortfolio(supabase, snapshot);
    } else {
      await writeLocalPortfolio(snapshot);
    }
    setPortfolio(snapshot);
    setModeError('');
    return snapshot;
  }, [mode, portfolio._revision, supabase]);

  const saveProfileSettings = useCallback(async (about) => {
    return savePortfolio({ ...portfolio, about });
  }, [portfolio, savePortfolio]);

  const login = useCallback(async ({ passcode, email, password }) => {
    if (mode === 'supabase' && supabase) {
      const result = await supabase.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      const data = await loadSupabasePortfolio(supabase);
      setPortfolio(data);
      setSession(result.data.session);
      return;
    }
    const expected = import.meta.env.VITE_ADMIN_PASSCODE || 'ajinot-admin';
    if (passcode !== expected) throw new Error('The passcode does not match.');
    sessionStorage.setItem(LOCAL_SESSION_KEY, 'true');
    setSession({ local: true });
  }, [mode, supabase]);

  const logout = useCallback(async () => {
    if (mode === 'supabase' && supabase) {
      await supabase.auth.signOut();
      setSession(null);
      setPortfolio(await loadSupabasePortfolio(supabase));
    }
    sessionStorage.removeItem(LOCAL_SESSION_KEY);
    setSession(null);
  }, [mode, supabase]);

  const resetPortfolio = useCallback(async () => {
    const next = seedSnapshot();
    await savePortfolio(next);
    return next;
  }, [savePortfolio]);

  const value = useMemo(() => ({
    portfolio,
    loading,
    mode,
    modeError,
    isAuthenticated: Boolean(session),
    session,
    savePortfolio,
    saveProfileSettings,
    resetPortfolio,
    login,
    logout,
    supabase,
  }), [portfolio, loading, mode, modeError, session, savePortfolio, saveProfileSettings, resetPortfolio, login, logout, supabase]);

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}
