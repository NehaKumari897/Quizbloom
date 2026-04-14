import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../firebase";
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Sun, Moon } from 'lucide-react';

export default function LoginPage() {
  // ✅ FIX: googleLoginWithFirebase use karo (setUser bhi karta hai)
  const { login, googleLoginWithFirebase } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  // ── Email Login ──────────────────────────────
  const handleEmailLogin = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! ');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  // ✅ FIX: Google Login — Firebase popup → googleLoginWithFirebase (sets user state)
  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      // Step 1: Firebase se real Google popup
      const result = await signInWithPopup(auth, provider);

      // Step 2: Context function call karo — setUser bhi hoga
      await googleLoginWithFirebase(result.user);

      toast.success(`Welcome, ${result.user.displayName}! `);
      navigate('/dashboard');  // ← ab yeh kaam karega
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/popup-closed-by-user') {
        toast.error('Popup band ho gaya. Dobara try karo.');
      } else if (err.code === 'auth/unauthorized-domain') {
        toast.error('Firebase Console mein "localhost" Authorized Domains mein add karo.');
      } else {
        toast.error('Google login failed. firebase.js config check karo.');
      }
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex blob-bg" style={{ background: 'var(--bg-primary)' }}>

      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-col justify-center items-center w-1/2 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #701a75 0%, #c026d3 50%, #f472b6 100%)' }}>
        <div className="absolute inset-0 opacity-20">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="absolute text-4xl animate-float" style={{
              left: `${(i * 37) % 100}%`, top: `${(i * 23) % 100}%`,
              animationDelay: `${(i * 0.3) % 3}s`, opacity: 0.6
            }}>
        
            </div>
          ))}
        </div>
        <div className="relative text-center text-white px-12">
          <div className="text-8xl mb-6 animate-float"></div>
          <h1 className="font-display text-5xl font-bold mb-4">QuizBloom</h1>
          <p className="text-xl opacity-90 font-body font-light">
            Your cute quiz companion for Week 1 to Week 12 and beyond! 
          </p>
          <div className="mt-8 flex gap-4 justify-center flex-wrap">
            {['Practice Mode', 'Test Mode', 'Track Progress'].map(t => (
              <div key={t} className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium">{t}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Right login form */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12">
        <button onClick={toggle} className="absolute top-5 right-5 p-2 rounded-xl transition-all"
          style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="w-full max-w-md animate-slide-up">
          <div className="lg:hidden text-center mb-8">
            <div className="text-5xl mb-3"></div>
            <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--accent)' }}>QuizBloom</h1>
          </div>

          <div className="card">
            <h2 className="font-display text-2xl font-bold mb-1">Welcome back! </h2>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              Sign in to continue your learning journey
            </p>

            {/* Email form */}
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="input-field"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Password</label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="input-field pr-11"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    required
                  />
                  <button type="button" onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-secondary)' }}>
                    {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
                {loading ? 'Signing in...' : 'Sign In '}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-5">
              <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>or continue with</span>
              <div className="flex-1 h-px" style={{ background: 'var(--border)' }} />
            </div>

            {/* Google button */}
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 py-3 rounded-xl font-semibold text-sm transition-all duration-200 hover:scale-[1.02] active:scale-95 disabled:opacity-60"
              style={{ background: 'var(--bg-secondary)', border: '2px solid var(--border)', color: 'var(--text-primary)' }}
            >
              {loading
                ? <span className="text-lg animate-spin inline-block"></span>
                : <svg width="18" height="18" viewBox="0 0 48 48">
                    <path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"/>
                    <path fill="#34A853" d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.32-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"/>
                    <path fill="#FBBC05" d="M11.68 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.68-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24c0 3.55.85 6.91 2.34 9.88l7.34-5.7z"/>
                    <path fill="#EA4335" d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.34 5.7c1.74-5.2 6.59-9.07 12.32-9.07z"/>
                  </svg>
              }
              {loading ? 'Opening Google...' : 'Continue with Google'}
            </button>

            <p className="text-center text-sm mt-5" style={{ color: 'var(--text-secondary)' }}>
              New here?{' '}
              <Link to="/register" className="font-semibold" style={{ color: 'var(--accent)' }}>
                Create account 
              </Link>
            </p>

          
          </div>
        </div>
      </div>
    </div>
  );
}