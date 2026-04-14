import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';
import { ChevronDown, ChevronRight, Layers, PlayCircle } from 'lucide-react';

export default function TopicsPage() {
  const [topics, setTopics] = useState([]);
  const [expanded, setExpanded] = useState({});
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    api.get('/topics').then(r => {
      setTopics(r.data);

      // ✅ Dashboard se aaye ho to us topic ko expand karo
      const expandId = location.state?.expandId;
      if (expandId) {
        setExpanded({ [expandId]: true });
        // Thoda wait karo phir us element pe scroll karo
        setTimeout(() => {
          const el = document.getElementById(`topic-${expandId}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 200);
      } else if (r.data[0]) {
        // Default: pehla topic expand
        setExpanded({ [r.data[0].id]: true });
      }
    });
  }, []);

  const toggle = id => setExpanded(p => ({ ...p, [id]: !p[id] }));

  const weekColors = ['#059669','#dc2626','#7c3aed','#db2777','#d97706','#0891b2','#059669','#dc2626','#7c3aed','#db2777','#d97706','#0891b2'];

  const filtered = topics.filter(t =>
    !search ||
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    t.children?.some(c => c.title.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-slide-up">
      {/* Header */}
      <div>
        <h2 className="font-display text-3xl font-bold">Quiz Topics </h2>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Week 1 to Week 12 — choose a week and start your quiz!
        </p>
      </div>

      {/* Search + All Quiz */}
      <div className="flex gap-3 flex-wrap">
        <input
          placeholder=" Search topics..."
          className="input-field flex-1 min-w-48"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <button
          onClick={() => navigate('/quiz/all')}
          className="btn-primary flex items-center gap-2 text-sm whitespace-nowrap"
        >
          <Layers size={16} /> All Quiz 
        </button>
      </div>

      {/* Topics list */}
      <div className="space-y-3">
        {filtered.map((topic, idx) => {
          const color = weekColors[idx % 12];
          const isOpen = expanded[topic.id];
          const subTopics = topic.children || [];

          return (
            <div
              key={topic.id}
              id={`topic-${topic.id}`}   // ✅ scroll target
              className="card overflow-hidden p-0 animate-slide-up"
              style={{ animationDelay: `${idx * 0.04}s` }}
            >
              {/* Topic header — click to expand */}
              <button
                onClick={() => toggle(topic.id)}
                className="w-full flex items-center gap-4 p-4 text-left transition-all hover:opacity-90"
                style={{ background: `linear-gradient(135deg, ${color}18, ${color}06)` }}
              >
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ background: `${color}22` }}>
                  {topic.icon || '📚'}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                      style={{ background: color }}>
                      Week {topic.week_number}
                    </span>
                    {subTopics.length > 0 && (
                      <span className="text-xs px-2 py-0.5 rounded-full"
                        style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                        {subTopics.length} sub-topics
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-base mt-1">{topic.title}</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {topic.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={e => { e.stopPropagation(); navigate(`/quiz/${topic.id}`); }}
                    className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all hover:scale-105"
                    style={{ background: color }}>
                    <PlayCircle size={13} /> Start
                  </button>
                  {isOpen
                    ? <ChevronDown size={18} style={{ color: 'var(--text-secondary)' }} />
                    : <ChevronRight size={18} style={{ color: 'var(--text-secondary)' }} />
                  }
                </div>
              </button>

              {/* Sub-topics — expand hone pe dikhte hain */}
              {isOpen && (
                <div className="border-t" style={{ borderColor: 'var(--border)' }}>
                  {/* Mobile start button */}
                  <div className="sm:hidden px-4 py-3" style={{ background: 'var(--bg-secondary)' }}>
                    <button
                      onClick={() => navigate(`/quiz/${topic.id}`)}
                      className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold text-white"
                      style={{ background: color }}>
                      <PlayCircle size={15} /> Start Week {topic.week_number} Quiz
                    </button>
                  </div>

                  {subTopics.length > 0 ? (
                    <div className="p-3 grid sm:grid-cols-3 gap-2">
                      {subTopics.map(sub => (
                        <button key={sub.id}
                          onClick={() => navigate(`/quiz/${sub.id}`)}
                          className="flex items-center gap-3 p-3 rounded-xl text-left transition-all hover:scale-[1.02] active:scale-95"
                          style={{ background: 'var(--bg-card)', border: `1.5px solid ${color}33` }}>
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm flex-shrink-0"
                            style={{ background: `${color}22`, color }}>
                            Q
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">{sub.title}</p>
                            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Sub-topic </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                      No sub-topics yet 
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <div className="text-5xl mb-3"></div>
          <p style={{ color: 'var(--text-secondary)' }}>No topics found for "{search}"</p>
        </div>
      )}
    </div>
  );
}