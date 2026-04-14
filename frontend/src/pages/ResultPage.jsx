import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../utils/api';
import { CheckCircle, XCircle, RotateCcw, Home, Trophy } from 'lucide-react';

export default function ResultPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);

  useEffect(() => {
    api.get('/attempts/history').then(r => setHistory(r.data));
  }, []);

  // If no state (direct nav), show history
  if (!state) {
    return (
      <div className="max-w-3xl mx-auto animate-slide-up">
        <h2 className="font-display text-3xl font-bold mb-6">My Results </h2>
        {history.length === 0 ? (
          <div className="card text-center py-16">
            <div className="text-5xl mb-3"></div>
            <p style={{ color: 'var(--text-secondary)' }}>No quiz attempts yet!</p>
            <button onClick={() => navigate('/topics')} className="btn-primary mt-4">Start a Quiz </button>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((h, i) => {
              const pct = Math.round(h.score / h.total * 100);
              return (
                <div key={i} className="card flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl flex-shrink-0"
                    style={{ background: pct >= 80 ? '#dcfce7' : pct >= 60 ? '#fef9c3' : '#fee2e2' }}>
                    {pct >= 80 ? '' : pct >= 60 ? '' : ''}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{h.topic_title}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {h.mode === 'practice' ? ' Practice' : ' Test'} • {new Date(h.completed_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg" style={{ color: pct >= 80 ? '#16a34a' : pct >= 60 ? '#ca8a04' : '#dc2626' }}>
                      {h.score}/{h.total}
                    </p>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{pct}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const { questions, answers, score, total, topic, mode, elapsed } = state;
  const pct = Math.round((score / total) * 100);
  const formatTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const grade = pct >= 90 ? { label: 'Excellent! ', color: '#16a34a', emoji: '' }
    : pct >= 80 ? { label: 'Great Job! ', color: '#059669', emoji: '' }
    : pct >= 70 ? { label: 'Good Work! ', color: '#0891b2', emoji: '' }
    : pct >= 60 ? { label: 'Keep Going! ', color: '#ca8a04', emoji: '' }
    : { label: 'Keep Practicing! ', color: '#dc2626',  };

  const correct = questions.filter((q, i) => answers[i] === q.correct_answer);
  const wrong = questions.filter((q, i) => answers[i] !== q.correct_answer && answers[i] !== undefined);
  const unanswered = questions.filter((_, i) => answers[i] === undefined);

  return (
    <div className="max-w-3xl mx-auto animate-slide-up space-y-6">
      {/* Score card */}
      <div className="card text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{
          background: `radial-gradient(circle at 50% 50%, ${grade.color}, transparent 70%)`
        }} />
        <div className="relative">
          <div className="text-6xl mb-3 animate-float">{grade.emoji}</div>
          <h2 className="font-display text-3xl font-bold mb-1">{grade.label}</h2>
          <p style={{ color: 'var(--text-secondary)' }}>{topic?.title}</p>

          <div className="my-6 flex items-center justify-center">
            <div className="relative w-36 h-36">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.9155" fill="none" stroke="var(--border)" strokeWidth="2.5" />
                <circle cx="18" cy="18" r="15.9155" fill="none" stroke={grade.color}
                  strokeWidth="2.5" strokeLinecap="round"
                  strokeDasharray={`${pct} ${100 - pct}`} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-4xl font-bold" style={{ color: grade.color }}>{pct}%</span>
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{score}/{total}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-6 text-sm">
            <div className="text-center">
              <p className="font-bold text-green-500 text-xl">{correct.length}</p>
              <p style={{ color: 'var(--text-secondary)' }}>Correct </p>
            </div>
            <div className="text-center">
              <p className="font-bold text-red-500 text-xl">{wrong.length}</p>
              <p style={{ color: 'var(--text-secondary)' }}>Wrong </p>
            </div>
            {unanswered.length > 0 && (
              <div className="text-center">
                <p className="font-bold text-yellow-500 text-xl">{unanswered.length}</p>
                <p style={{ color: 'var(--text-secondary)' }}>Skipped </p>
              </div>
            )}
            <div className="text-center">
              <p className="font-bold text-xl" style={{ color: 'var(--accent)' }}>{formatTime(elapsed)}</p>
              <p style={{ color: 'var(--text-secondary)' }}>Time </p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed feedback */}
      <div className="card">
        <h3 className="font-display text-xl font-bold mb-4">Detailed Feedback </h3>
        <div className="space-y-4">
          {questions.map((q, i) => {
            const userAns = answers[i];
            const isCorrect = userAns === q.correct_answer;
            const isSkipped = userAns === undefined;

            return (
              <div key={i} className="p-4 rounded-xl border"
                style={{
                  background: isSkipped ? 'var(--bg-secondary)' : isCorrect ? '#dcfce720' : '#fee2e220',
                  borderColor: isSkipped ? 'var(--border)' : isCorrect ? '#22c55e' : '#ef4444'
                }}>
                <div className="flex items-start gap-3 mb-3">
                  <div className="flex-shrink-0 mt-0.5">
                    {isSkipped ? <span className="text-lg">⏭</span>
                      : isCorrect ? <CheckCircle size={18} className="text-green-500" />
                      : <XCircle size={18} className="text-red-500" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                        style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>Q{i + 1}</span>
                      {q.topic_title && (
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{q.topic_title}</span>
                      )}
                    </div>
                    <p className="font-semibold text-sm mb-3">{q.question}</p>

                    <div className="space-y-1.5">
                      {q.options.map((opt, oi) => {
                        const isUser = oi === userAns;
                        const isRight = oi === q.correct_answer;
                        let optStyle = { color: 'var(--text-secondary)', background: 'transparent' };
                        if (isRight) optStyle = { color: '#15803d', background: '#dcfce7', fontWeight: '600' };
                        else if (isUser && !isRight) optStyle = { color: '#b91c1c', background: '#fee2e2', fontWeight: '600' };

                        return (
                          <div key={oi} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm" style={optStyle}>
                            <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                              style={{ background: isRight ? '#22c55e' : isUser ? '#ef4444' : 'var(--border)', color: isRight || isUser ? 'white' : 'var(--text-secondary)' }}>
                              {['A', 'B', 'C', 'D'][oi]}
                            </span>
                            {opt}
                            {isRight && <span className="ml-auto"></span>}
                            {isUser && !isRight && <span className="ml-auto"></span>}
                          </div>
                        );
                      })}
                    </div>

                    {q.explanation && (
                      <div className="mt-2 p-2 rounded-lg text-xs" style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                         {q.explanation}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 flex-wrap">
        <button onClick={() => navigate('/dashboard')} className="btn-outline flex items-center gap-2 flex-1">
          <Home size={16} /> Dashboard
        </button>
        <button onClick={() => navigate('/topics')} className="btn-primary flex items-center gap-2 flex-1">
          <RotateCcw size={16} /> Try Another Quiz 
        </button>
      </div>
    </div>
  );
}
