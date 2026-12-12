import { useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabaseClient';
import { Login } from './components/Login';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => listener.subscription.unsubscribe();
  }, []);

  if (!session) return <Login />;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Dashboard Fatturato ({session.user.email})</h1>
        <button onClick={() => supabase.auth.signOut()} className="text-sm text-red-600 hover:underline">
          Esci
        </button>
      </div>
      <p className="text-slate-600">Accesso effettuato con successo. Pronto per caricare i dati.</p>
    </div>
  );
}
