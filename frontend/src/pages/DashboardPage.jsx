import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { ArrowRight } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [topics, setTopics] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    api.get('/attempts/history').then(r => setHistory(r.data));
    api.get('/topics').then(r => setTopics(r.data));
    api.get('/attempts/leaderboard').then(r => setLeaderboard(r.data));
  }, []);

  const avgScore = history.length
    ? Math.round(history.reduce((a, b) => a + (b.score / b.total) * 100, 0) / history.length)
    : 0;

  const stats = [
    { label: 'Quizzes Done', value: history.length, icon: '📝', color: '#c026d3' },
    { label: 'Avg Score', value: `${avgScore}%`, icon: '⭐', color: '#db2777' },
    { label: 'Topics Available', value: topics.length, icon: '📚', color: '#7c3aed' },
    { label: 'Best Score', value: history.length ? `${Math.max(...history.map(h => Math.round(h.score / h.total * 100)))}%` : '—', icon: '🏆', color: '#d97706' },
  ];

  const greetings = ['Good morning', 'Hello', 'Hey there', 'Welcome back'];
  const greeting = greetings[Math.floor(Date.now() / 1000 / 3600) % greetings.length];

  // ✅ Quick Access click → Topics page pe jao, us topic ko expand karo
  const handleQuickAccess = (topicId) => {
    navigate('/topics', { state: { expandId: topicId } });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-display text-3xl font-bold">{greeting}, {user?.name?.split(' ')[0]}! </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Ready to bloom today? Let's quiz! 
          </p>
        </div>
        <button onClick={() => navigate('/topics')} className="btn-primary hidden sm:flex items-center gap-2 text-sm">
          Start Quiz <ArrowRight size={16} />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="card text-center group hover:scale-[1.03] transition-all duration-300 cursor-default">
            <div className="text-3xl mb-2 group-hover:animate-float">{s.icon}</div>
            <div className="font-display text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent activity */}
        <div className="lg:col-span-2 card">
          <h3 className="font-display text-lg font-bold mb-4">Recent Activity </h3>
          {history.length === 0 ? (
            <div className="text-center py-10">
              <div className="text-5xl mb-3"></div>
              <p style={{ color: 'var(--text-secondary)' }}>No quizzes yet — let's start! </p>
              <button onClick={() => navigate('/topics')} className="btn-primary mt-4 text-sm">
                Take First Quiz 
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {history.slice(0, 6).map((h, i) => {
                const pct = Math.round(h.score / h.total * 100);
                return (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-xl transition-all hover:scale-[1.01]"
                    style={{ background: 'var(--bg-secondary)' }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                      style={{ background: pct >= 80 ? '#dcfce7' : pct >= 60 ? '#fef9c3' : '#fee2e2' }}>
                      {pct >= 80 ? '🌟' : pct >= 60 ? '✨' : '💪'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{h.topic_title}</p>
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {h.mode === 'practice' ? ' Practice' : 'Test'} • {new Date(h.completed_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className="font-bold text-sm" style={{ color: pct >= 80 ? '#16a34a' : pct >= 60 ? '#ca8a04' : '#dc2626' }}>
                        {h.score}/{h.total}
                      </span>
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{pct}%</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Leaderboard */}
        <div className="card">
          <h3 className="font-display text-lg font-bold mb-4"> Leaderboard</h3>
          {leaderboard.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-2"></div>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Be the first to score!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {leaderboard.slice(0, 8).map((l, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-lg w-6 text-center">
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`}
                  </span>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, var(--accent), #f472b6)' }}>
                    {l.name[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate">{l.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{l.attempts} attempts</p>
                  </div>
                  <span className="text-sm font-bold" style={{ color: 'var(--accent)' }}>
                    {Math.round(l.avg_score)}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Access — click karo to see topic with all weeks */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-lg font-bold">Quick Access </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Click here to see topics
            </p>
          </div>
          <button onClick={() => navigate('/topics')} className="text-sm font-semibold flex items-center gap-1" style={{ color: 'var(--accent)' }}>
            View all <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {topics.slice(0, 12).map((t, i) => (
            <button key={t.id}
              onClick={() => handleQuickAccess(t.id)}  // ✅ Topics page pe jao, expand karo
              className="flex flex-col items-center gap-2 p-3 rounded-xl text-center transition-all hover:scale-105 active:scale-95"
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
              <span className="text-2xl">{t.icon}</span>
              <span className="text-xs font-semibold leading-tight text-center" style={{ color: 'var(--text-secondary)' }}>
  {t.title.length > 12 ? t.title.substring(0, 12) + '…' : t.title}

              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}