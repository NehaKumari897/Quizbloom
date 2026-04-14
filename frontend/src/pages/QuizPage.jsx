import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight, Send, Zap, BookOpen, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function QuizPage() {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [topic, setTopic] = useState(null);
  const [mode, setMode] = useState(null); // null = select, 'practice', 'test'
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [startTime] = useState(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (topicId === 'all') {
          const r = await api.get('/questions/all');
          setQuestions(r.data);
          setTopic({ title: 'All Topics Quiz ', icon: '' });
        } else {
          const [qRes, tRes] = await Promise.all([
            api.get(`/questions/topic/${topicId}`),
            api.get(`/topics/${topicId}`)
          ]);
          setQuestions(qRes.data);
          setTopic(tRes.data);
        }
      } catch { toast.error('Failed to load quiz'); navigate('/topics'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [topicId]);

  useEffect(() => {
    if (mode) {
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [mode]);

  const formatTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const selectAnswer = (qIdx, optIdx) => {
    if (mode === 'test' && submitted) return;
    setAnswers(a => ({ ...a, [qIdx]: optIdx }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      const unanswered = questions.length - Object.keys(answers).length;
      if (!window.confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) return;
    }
    clearInterval(timerRef.current);
    const score = questions.reduce((acc, q, i) => answers[i] === q.correct_answer ? acc + 1 : acc, 0);
    try {
      await api.post('/attempts', {
        topic_id: topicId === 'all' ? questions[0]?.topic_id || 'all' : topicId,
        mode, answers: Object.values(answers), score, total: questions.length, time_taken: elapsed
      });
    } catch { }
    if (mode === 'test') {
      setSubmitted(true);
      setTimeout(() => {
        navigate('/result', { state: { questions, answers, score, total: questions.length, topic, mode, elapsed } });
      }, 500);
    }
  };

  if (loading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="text-5xl mb-3 animate-float"></div>
        <p style={{ color: 'var(--text-secondary)' }}>Loading quiz...</p>
      </div>
    </div>
  );

  // Mode selection screen
  if (!mode) return (
    <div className="max-w-xl mx-auto animate-slide-up">
      <button onClick={() => navigate('/topics')} className="flex items-center gap-1 text-sm mb-6"
        style={{ color: 'var(--text-secondary)' }}>
        <ChevronLeft size={16} /> Back to Topics
      </button>

      <div className="card text-center mb-6">
        <div className="text-5xl mb-3">{topic?.icon || ''}</div>
        <h2 className="font-display text-2xl font-bold">{topic?.title}</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          {questions.length} questions ready for you 
        </p>
      </div>

      <h3 className="font-display text-xl font-bold mb-4 text-center">Choose Your Mode </h3>
      <div className="grid sm:grid-cols-2 gap-4">
        {/* Practice Mode */}
        <button onClick={() => setMode('practice')}
          className="card text-left group hover:scale-[1.03] transition-all duration-300 border-2"
          style={{ borderColor: '#7c3aed' }}>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-2xl"
            style={{ background: '#7c3aed22' }}>1</div>
          <h4 className="font-display font-bold text-lg mb-2" style={{ color: '#7c3aed' }}>Practice Mode</h4>
          <ul className="space-y-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <li className="flex items-center gap-2"><CheckCircle size={14} className="text-green-500" /> Instant answer feedback</li>
            <li className="flex items-center gap-2"><CheckCircle size={14} className="text-green-500" /> Green = Correct </li>
            <li className="flex items-center gap-2"><CheckCircle size={14} className="text-green-500" /> Red = Wrong </li>
            <li className="flex items-center gap-2"><CheckCircle size={14} className="text-green-500" /> See explanations</li>
          </ul>
          <div className="mt-4 px-4 py-2 rounded-xl text-sm font-semibold text-white text-center"
            style={{ background: '#7c3aed' }}>Start Practice </div>
        </button>

        {/* Test Mode */}
        <button onClick={() => setMode('test')}
          className="card text-left group hover:scale-[1.03] transition-all duration-300 border-2"
          style={{ borderColor: '#db2777' }}>
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 text-2xl"
            style={{ background: '#db277722' }}>2</div>
          <h4 className="font-display font-bold text-lg mb-2" style={{ color: '#db2777' }}>Test Mode</h4>
          <ul className="space-y-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <li className="flex items-center gap-2"><Zap size={14} className="text-yellow-500" /> No answer hints</li>
            <li className="flex items-center gap-2"><Zap size={14} className="text-yellow-500" /> Submit all at once</li>
            <li className="flex items-center gap-2"><Zap size={14} className="text-yellow-500" /> Full results page</li>
            <li className="flex items-center gap-2"><Zap size={14} className="text-yellow-500" /> Score & analysis</li>
          </ul>
          <div className="mt-4 px-4 py-2 rounded-xl text-sm font-semibold text-white text-center"
            style={{ background: '#db2777' }}>Start Test </div>
        </button>
      </div>
    </div>
  );

  // Quiz screen
  const q = questions[current];
  const answered = answers[current] !== undefined;
  const isCorrect = answered && answers[current] === q.correct_answer;

  return (
    <div className="max-w-2xl mx-auto animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => { if (window.confirm('Exit quiz?')) navigate('/topics'); }}
          className="flex items-center gap-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <ChevronLeft size={16} /> Exit
        </button>
        <div className="flex items-center gap-3">
          <span className="text-xs px-3 py-1.5 rounded-full font-semibold"
            style={{ background: mode === 'practice' ? '#7c3aed22' : '#db277722', color: mode === 'practice' ? '#7c3aed' : '#db2777' }}>
            {mode === 'practice' ? ' Practice' : ' Test'}
          </span>
          <div className="flex items-center gap-1.5 text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>
            <Clock size={14} /> {formatTime(elapsed)}
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
          <span>Question {current + 1} of {questions.length}</span>
          <span>{Object.keys(answers).length} answered</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-secondary)' }}>
          <div className="h-full rounded-full transition-all duration-500"
            style={{ width: `${((current + 1) / questions.length) * 100}%`, background: 'linear-gradient(90deg, var(--accent), var(--accent-light))' }} />
        </div>

        {/* Dot nav */}
        <div className="flex gap-1.5 mt-3 flex-wrap">
          {questions.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)}
              className="w-6 h-6 rounded-full text-xs font-bold transition-all duration-200"
              style={{
                background: i === current
                  ? 'var(--accent)'
                  : answers[i] !== undefined
                    ? mode === 'practice'
                      ? answers[i] === questions[i].correct_answer ? '#22c55e' : '#ef4444'
                      : '#7c3aed'
                    : 'var(--bg-secondary)',
                color: i === current || answers[i] !== undefined ? 'white' : 'var(--text-secondary)',
                transform: i === current ? 'scale(1.2)' : 'scale(1)'
              }}>
              {i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Question card */}
      <div className="card mb-4">
        <div className="flex items-start gap-3 mb-6">
          <span className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
            style={{ background: 'var(--accent)' }}>{current + 1}</span>
          <p className="font-semibold text-lg leading-relaxed">{q.question}</p>
        </div>

        {/* Options */}
        <div className="space-y-3">
          {q.options.map((opt, oi) => {
            let style = { background: 'var(--bg-secondary)', border: '2px solid var(--border)', color: 'var(--text-primary)' };
            let icon = null;
            if (mode === 'practice' && answered) {
              if (oi === q.correct_answer) {
                style = { background: '#dcfce7', border: '2px solid #22c55e', color: '#15803d' };
                icon = <CheckCircle size={18} className="text-green-500 flex-shrink-0" />;
              } else if (oi === answers[current]) {
                style = { background: '#fee2e2', border: '2px solid #ef4444', color: '#b91c1c' };
                icon = <XCircle size={18} className="text-red-500 flex-shrink-0" />;
              }
            } else if (oi === answers[current]) {
              style = { background: 'var(--bg-secondary)', border: '2px solid var(--accent)', color: 'var(--accent)' };
            }

            return (
              <button key={oi} onClick={() => selectAnswer(current, oi)}
                className="w-full flex items-center gap-3 p-4 rounded-xl text-left transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] font-medium"
                style={style}>
                <span className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{ background: oi === answers[current] ? 'var(--accent)' : 'var(--border)', color: oi === answers[current] ? 'white' : 'var(--text-secondary)' }}>
                  {['A', 'B', 'C', 'D'][oi]}
                </span>
                <span className="flex-1">{opt}</span>
                {icon}
              </button>
            );
          })}
        </div>

        {/* Practice explanation */}
        {mode === 'practice' && answered && q.explanation && (
          <div className="mt-4 p-4 rounded-xl animate-slide-up"
            style={{ background: isCorrect ? '#dcfce7' : '#fef9c3', border: `1px solid ${isCorrect ? '#22c55e' : '#ca8a04'}` }}>
            <p className="text-sm font-semibold mb-1">{isCorrect ? ' Correct!' : ' Explanation:'}</p>
            <p className="text-sm">{q.explanation}</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between gap-3">
        <button onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0}
          className="btn-outline flex items-center gap-2 text-sm disabled:opacity-40">
          <ChevronLeft size={16} /> Previous
        </button>

        {current < questions.length - 1 ? (
          <button onClick={() => setCurrent(c => c + 1)} className="btn-primary flex items-center gap-2 text-sm">
            Next <ChevronRight size={16} />
          </button>
        ) : (
          mode === 'test' ? (
            <button onClick={handleSubmit} className="btn-primary flex items-center gap-2 text-sm"
              style={{ background: 'linear-gradient(135deg, #db2777, #f472b6)' }}>
              <Send size={16} /> Submit Quiz
            </button>
          ) : (
            <button onClick={() => navigate('/result', { state: { questions, answers, score: questions.reduce((a, q, i) => answers[i] === q.correct_answer ? a + 1 : a, 0), total: questions.length, topic, mode, elapsed } })}
              className="btn-primary flex items-center gap-2 text-sm">
              See Results 
            </button>
          )
        )}
      </div>
    </div>
  );
}
