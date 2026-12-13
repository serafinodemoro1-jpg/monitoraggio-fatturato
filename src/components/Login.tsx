import { useState } from 'react';
import { BarChart3, Lock, Mail, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-800 via-indigo-800 to-violet-900 p-4">
      <form onSubmit={handleLogin} className="bg-white/95 backdrop-blur-md p-8 rounded-3xl shadow-2xl border border-white/20 w-full max-w-sm space-y-5">
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg shadow-indigo-500/30">
            <BarChart3 className="w-7 h-7 text-amber-300" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center justify-center gap-1.5">
            Monitoraggio Fatturato <Sparkles className="w-4 h-4 text-amber-500" />
          </h1>
          <p className="text-xs font-medium text-slate-500">Accedi per visualizzare obiettivi e performance</p>
        </div>
        {error && <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 p-2.5 rounded-xl text-center">{error}</p>}
        <div className="space-y-3">
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-none pl-10 pr-3.5 py-2.5 rounded-xl text-sm transition-all" required />
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white focus:outline-none pl-10 pr-3.5 py-2.5 rounded-xl text-sm transition-all" required />
          </div>
        </div>
        <button type="submit" className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/30 transition-all">
          Accedi alla Dashboard
        </button>
      </form>
    </div>
  );
}
