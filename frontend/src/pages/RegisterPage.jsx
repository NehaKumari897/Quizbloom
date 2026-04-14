// ✅ RegisterPage.jsx — Success screen dikhata hai phir /login pe bhejta hai
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Sun, Moon } from 'lucide-react';
import api from '../utils/api';

export default function RegisterPage() {
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [registeredName, setRegisteredName] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error('Passwords do not match!');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone || undefined,
      });
      setRegisteredName(form.name);
      setRegistered(true);
      toast.success('Account created! ');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  const fields = [
    { key: 'name', label: 'Full Name', type: 'text', placeholder: 'Your beautiful name ✨' },
    { key: 'email', label: 'Email Address', type: 'email', placeholder: 'you@example.com' },
    { key: 'phone', label: 'Phone (optional)', type: 'tel', placeholder: '+91 98765 43210' },
  ];

  // ── SUCCESS SCREEN ──────────────────────────────────────
  if (registered) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 blob-bg" style={{ background: 'var(--bg-primary)' }}>
        <div className="w-full max-w-sm text-center animate-pop">
          <div className="text-7xl mb-6 animate-float"></div>
          <div className="card">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl mx-auto mb-4"
              style={{ background: 'linear-gradient(135deg,#22c55e,#4ade80)' }}>
              
            </div>
            <h2 className="font-display text-2xl font-bold mb-2">Account Created! </h2>
            <p className="mb-1" style={{ color: 'var(--text-secondary)' }}>
              Welcome to QuizBloom,{' '}
              <span className="font-semibold" style={{ color: 'var(--accent)' }}>{registeredName}</span>! 
            </p>
            <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
              Your account is ready. Now sign in and start the quiz!
            </p>
            <div className="mb-5 px-4 py-3 rounded-xl text-sm"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
              You will be redirected to the Sign In page in 3 seconds...
            </div>
            <button onClick={() => navigate('/login')} className="btn-primary w-full">
              Sign In now
            </button>
            <div className="flex justify-center gap-2 mt-5">
              {['#c026d3','#f472b6','#7c3aed','#34d399','#f97316'].map((c,i) => (
                <div key={i} className="w-2.5 h-2.5 rounded-full animate-float"
                  style={{ background: c, animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── REGISTER FORM ───────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 blob-bg" style={{ background: 'var(--bg-primary)' }}>
      <button onClick={toggle} className="absolute top-5 right-5 p-2 rounded-xl transition-all"
        style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
        {dark ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3 animate-float"></div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--accent)' }}>Join QuizBloom</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Start your learning journey today </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map(f => (
              <div key={f.key}>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>{f.label}</label>
                <input type={f.type} placeholder={f.placeholder} className="input-field"
                  value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  required={f.key !== 'phone'} />
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Password</label>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} placeholder="Min 6 characters" className="input-field pr-11"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-secondary)' }}>
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Confirm Password</label>
              <input type="password" placeholder="Same password again" className="input-field"
                value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} required />
            </div>

            {form.password && (
              <div className="space-y-1">
                <div className="flex gap-1">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="h-1 flex-1 rounded-full transition-all duration-300"
                      style={{ background: form.password.length >= i*2 ? i<=1?'#ef4444':i<=2?'#f97316':i<=3?'#eab308':'#22c55e' : 'var(--border)' }} />
                  ))}
                </div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {form.password.length < 4 ? 'Too short' : form.password.length < 6 ? 'Weak' : form.password.length < 8 ? 'Good' : 'Strong! ✨'}
                </p>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? ' Creating account...' : 'Create Account '}
            </button>
          </form>

          <p className="text-center text-sm mt-5" style={{ color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold" style={{ color: 'var(--accent)' }}>Sign in </Link>
          </p>
        </div>
      </div>
    </div>
  );
}