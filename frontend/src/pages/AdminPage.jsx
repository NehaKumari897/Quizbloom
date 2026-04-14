import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Edit3, ChevronDown, ChevronRight, BookOpen, HelpCircle, Save, X } from 'lucide-react';

const emptyTopic = { title: '', description: '', icon: '', color: '#7c3aed', week_number: '', parent_id: '' };
const emptyQ = { topic_id: '', question: '', options: ['', '', '', ''], correct_answer: 0, explanation: '', difficulty: 'medium' };

export default function AdminPage() {
  const [topics, setTopics] = useState([]);
  const [activeTab, setActiveTab] = useState('topics'); // topics | questions
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [showQForm, setShowQForm] = useState(false);
  const [topicForm, setTopicForm] = useState(emptyTopic);
  const [qForm, setQForm] = useState(emptyQ);
  const [editingTopic, setEditingTopic] = useState(null);
  const [editingQ, setEditingQ] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState('');
  const [expanded, setExpanded] = useState({});

  const loadTopics = () => api.get('/topics').then(r => setTopics(r.data));
  useEffect(() => { loadTopics(); }, []);

  const loadQuestions = (topicId) => {
    setSelectedTopic(topicId);
    api.get(`/questions/topic/${topicId}`).then(r => setQuestions(r.data));
  };

  // Topic CRUD
  const saveTopic = async () => {
    try {
      if (editingTopic) {
        await api.put(`/topics/${editingTopic}`, topicForm);
        toast.success('Topic updated! ');
      } else {
        await api.post('/topics', topicForm);
        toast.success('Topic created! ');
      }
      setShowTopicForm(false); setTopicForm(emptyTopic); setEditingTopic(null);
      loadTopics();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const deleteTopic = async (id) => {
    if (!window.confirm('Delete this topic and all its questions?')) return;
    await api.delete(`/topics/${id}`);
    toast.success('Deleted!'); loadTopics();
  };

  const editTopic = (t) => {
    setTopicForm({ title: t.title, description: t.description || '', icon: t.icon, color: t.color, week_number: t.week_number || '', parent_id: t.parent_id || '' });
    setEditingTopic(t.id); setShowTopicForm(true);
  };

  // Question CRUD
  const saveQuestion = async () => {
    if (!qForm.topic_id) return toast.error('Select a topic');
    if (!qForm.question) return toast.error('Enter question');
    if (qForm.options.some(o => !o)) return toast.error('Fill all options');
    try {
      if (editingQ) {
        await api.put(`/questions/${editingQ}`, qForm);
        toast.success('Question updated! ');
      } else {
        await api.post('/questions', qForm);
        toast.success('Question added! ');
      }
      setShowQForm(false); setQForm(emptyQ); setEditingQ(null);
      if (selectedTopic) loadQuestions(selectedTopic);
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const deleteQuestion = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    await api.delete(`/questions/${id}`);
    toast.success('Deleted!');
    if (selectedTopic) loadQuestions(selectedTopic);
  };

  const editQ = (q) => {
    setQForm({ topic_id: q.topic_id, question: q.question, options: [...q.options], correct_answer: q.correct_answer, explanation: q.explanation || '', difficulty: q.difficulty });
    setEditingQ(q.id); setShowQForm(true);
  };

  // Flatten 3-level: Subject → Week → Sub-topics
  const allTopicsFlat = topics.flatMap(subject => [
    subject,
    ...(subject.children || []).flatMap(week => [week, ...(week.children || [])])
  ]);

  return (
    <div className="max-w-5xl mx-auto animate-slide-up space-y-6">
      <div>
        <h2 className="font-display text-3xl font-bold">Admin Panel </h2>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>Manage quiz content — topics and questions</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 rounded-xl w-fit" style={{ background: 'var(--bg-secondary)' }}>
        {[{ id: 'topics', icon: BookOpen, label: 'Topics' }, { id: 'questions', icon: HelpCircle, label: 'Questions' }].map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all"
            style={activeTab === t.id
              ? { background: 'var(--bg-card)', color: 'var(--accent)', boxShadow: '0 2px 8px var(--shadow)' }
              : { color: 'var(--text-secondary)' }
            }>
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      {/* ─── TOPICS TAB ─── */}
      {activeTab === 'topics' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{topics.length} topics total</p>
            <button onClick={() => { setShowTopicForm(true); setEditingTopic(null); setTopicForm(emptyTopic); }}
              className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={15} /> Add Topic
            </button>
          </div>

          {/* Topic form */}
          {showTopicForm && (
            <div className="card border-2 animate-slide-up" style={{ borderColor: 'var(--accent)' }}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-display font-bold text-lg">{editingTopic ? 'Edit Topic' : 'New Topic'} </h3>
                <button onClick={() => { setShowTopicForm(false); setEditingTopic(null); }} style={{ color: 'var(--text-secondary)' }}><X size={18} /></button>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Title *</label>
                  <input className="input-field" placeholder="Topic title" value={topicForm.title}
                    onChange={e => setTopicForm(f => ({ ...f, title: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Week Number</label>
                  <input type="number" className="input-field" placeholder="1-12" value={topicForm.week_number}
                    onChange={e => setTopicForm(f => ({ ...f, week_number: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Icon (emoji)</label>
                  <input className="input-field" placeholder="" value={topicForm.icon}
                    onChange={e => setTopicForm(f => ({ ...f, icon: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Color</label>
                  <div className="flex gap-2">
                    <input type="color" className="h-11 w-16 rounded-xl border-2 cursor-pointer" style={{ borderColor: 'var(--border)' }}
                      value={topicForm.color} onChange={e => setTopicForm(f => ({ ...f, color: e.target.value }))} />
                    <input className="input-field flex-1" value={topicForm.color}
                      onChange={e => setTopicForm(f => ({ ...f, color: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Parent Topic (for sub-topic)</label>
                  <select className="input-field" value={topicForm.parent_id}
                    onChange={e => setTopicForm(f => ({ ...f, parent_id: e.target.value }))}>
                    <option value="">None (main topic)</option>
                    {topics.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Description</label>
                  <input className="input-field" placeholder="Short description" value={topicForm.description}
                    onChange={e => setTopicForm(f => ({ ...f, description: e.target.value }))} />
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={saveTopic} className="btn-primary flex items-center gap-2 text-sm">
                  <Save size={14} /> {editingTopic ? 'Update' : 'Create'} Topic
                </button>
                <button onClick={() => { setShowTopicForm(false); setEditingTopic(null); }} className="btn-outline text-sm">Cancel</button>
              </div>
            </div>
          )}

          {/* Topics list */}
          {topics.map((t, i) => (
            <div key={t.id} className="card p-0 overflow-hidden">
              <div className="flex items-center gap-4 p-4"
                style={{ background: `${t.color}10`, borderBottom: '1px solid var(--border)' }}>
                <span className="text-2xl">{t.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{ background: t.color }}>
                      {t.week_number ? `Week ${t.week_number}` : 'Subject'}
                    </span>
                    <h4 className="font-semibold">{t.title}</h4>
                  </div>
                  {t.children?.length > 0 && (
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{t.children.length} sub-topics</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { loadQuestions(t.id); setActiveTab('questions'); }}
                    className="p-2 rounded-lg text-xs font-semibold transition-all hover:scale-105"
                    style={{ background: `${t.color}22`, color: t.color }}>
                    Questions
                  </button>
                  <button onClick={() => editTopic(t)} className="p-2 rounded-lg transition-all hover:scale-105"
                    style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                    <Edit3 size={15} />
                  </button>
                  <button onClick={() => deleteTopic(t.id)} className="p-2 rounded-lg transition-all hover:scale-105 hover:text-red-500"
                    style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              {t.children?.map(c => (
                <div key={c.id} className="flex items-center gap-4 px-4 py-3 border-t"
                  style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
                  <span className="text-sm ml-6"> {c.title}</span>
                  <div className="flex items-center gap-2 ml-auto">
                    <button onClick={() => { loadQuestions(c.id); setActiveTab('questions'); }}
                      className="text-xs font-semibold px-2 py-1 rounded-lg transition-all"
                      style={{ background: `${t.color}22`, color: t.color }}>Qs</button>
                    <button onClick={() => editTopic(c)} style={{ color: 'var(--text-secondary)' }}><Edit3 size={13} /></button>
                    <button onClick={() => deleteTopic(c.id)} className="hover:text-red-500" style={{ color: 'var(--text-secondary)' }}><Trash2 size={13} /></button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* ─── QUESTIONS TAB ─── */}
      {activeTab === 'questions' && (
        <div className="space-y-4">
          <div className="flex gap-3 flex-wrap items-center">
            <select className="input-field flex-1 min-w-48" value={selectedTopic}
              onChange={e => loadQuestions(e.target.value)}>
              <option value="">Select a topic to view questions</option>
              {allTopicsFlat.map(t => (
                <option key={t.id} value={t.id}>
                  {t.parent_id
                    ? (allTopicsFlat.find(x => x.id === t.parent_id)?.parent_id ? '      └ ' : '  └ ')
                    : ''
                  }{t.title}
                </option>
              ))}
            </select>
            <button onClick={() => { setShowQForm(true); setEditingQ(null); setQForm({ ...emptyQ, topic_id: selectedTopic }); }}
              className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={15} /> Add Question
            </button>
          </div>

          {/* Question form */}
          {showQForm && (
            <div className="card border-2 animate-slide-up" style={{ borderColor: 'var(--accent)' }}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-display font-bold text-lg">{editingQ ? 'Edit Question' : 'New Question'} </h3>
                <button onClick={() => { setShowQForm(false); setEditingQ(null); }} style={{ color: 'var(--text-secondary)' }}><X size={18} /></button>
              </div>
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Topic *</label>
                    <select className="input-field" value={qForm.topic_id} onChange={e => setQForm(f => ({ ...f, topic_id: e.target.value }))}>
                      <option value="">Select topic</option>
                      {allTopicsFlat.map(t => <option key={t.id} value={t.id}>{t.parent_id ? '  └ ' : ''}{t.title}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Difficulty</label>
                    <select className="input-field" value={qForm.difficulty} onChange={e => setQForm(f => ({ ...f, difficulty: e.target.value }))}>
                      {['easy', 'medium', 'hard'].map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Question *</label>
                  <textarea className="input-field" rows={2} placeholder="Type your question here..." value={qForm.question}
                    onChange={e => setQForm(f => ({ ...f, question: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Options (click radio to mark correct) *</label>
                  <div className="space-y-2">
                    {qForm.options.map((opt, oi) => (
                      <div key={oi} className="flex items-center gap-3">
                        <button onClick={() => setQForm(f => ({ ...f, correct_answer: oi }))}
                          className="w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0"
                          style={{ borderColor: qForm.correct_answer === oi ? '#22c55e' : 'var(--border)', background: qForm.correct_answer === oi ? '#22c55e' : 'transparent' }}>
                          {qForm.correct_answer === oi && <div className="w-3 h-3 rounded-full bg-white" />}
                        </button>
                        <span className="text-xs font-bold w-6 text-center" style={{ color: 'var(--text-secondary)' }}>{['A','B','C','D'][oi]}</span>
                        <input className="input-field flex-1" placeholder={`Option ${['A','B','C','D'][oi]}`}
                          value={opt} onChange={e => {
                            const opts = [...qForm.options];
                            opts[oi] = e.target.value;
                            setQForm(f => ({ ...f, options: opts }));
                          }} />
                      </div>
                    ))}
                  </div>
                  <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
                     Correct answer: <strong>Option {['A','B','C','D'][qForm.correct_answer]}</strong>
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>Explanation (optional)</label>
                  <textarea className="input-field" rows={2} placeholder="Why is this the correct answer?" value={qForm.explanation}
                    onChange={e => setQForm(f => ({ ...f, explanation: e.target.value }))} />
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button onClick={saveQuestion} className="btn-primary flex items-center gap-2 text-sm">
                  <Save size={14} /> {editingQ ? 'Update' : 'Add'} Question
                </button>
                <button onClick={() => { setShowQForm(false); setEditingQ(null); }} className="btn-outline text-sm">Cancel</button>
              </div>
            </div>
          )}

          {/* Questions list */}
          {!selectedTopic ? (
            <div className="card text-center py-12">
              <div className="text-5xl mb-3"></div>
              <p style={{ color: 'var(--text-secondary)' }}>Select a topic to manage its questions</p>
            </div>
          ) : questions.length === 0 ? (
            <div className="card text-center py-12">
              <div className="text-5xl mb-3"></div>
              <p style={{ color: 'var(--text-secondary)' }}>No questions yet — add the first one!</p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{questions.length} questions</p>
              {questions.map((q, i) => (
                <div key={q.id} className="card">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                          style={{ background: 'var(--accent)' }}>{i + 1}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full"
                          style={{ background: q.difficulty === 'easy' ? '#dcfce7' : q.difficulty === 'hard' ? '#fee2e2' : '#fef9c3', color: q.difficulty === 'easy' ? '#15803d' : q.difficulty === 'hard' ? '#b91c1c' : '#92400e' }}>
                          {q.difficulty}
                        </span>
                      </div>
                      <p className="font-semibold text-sm mb-3">{q.question}</p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {q.options.map((opt, oi) => (
                          <div key={oi} className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs"
                            style={{ background: oi === q.correct_answer ? '#dcfce7' : 'var(--bg-secondary)', color: oi === q.correct_answer ? '#15803d' : 'var(--text-secondary)', fontWeight: oi === q.correct_answer ? '600' : '400' }}>
                            <span>{['A','B','C','D'][oi]}.</span> {opt}
                            {oi === q.correct_answer && <span className="ml-auto"></span>}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button onClick={() => editQ(q)} className="p-2 rounded-lg transition-all hover:scale-110"
                        style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                        <Edit3 size={14} />
                      </button>
                      <button onClick={() => deleteQuestion(q.id)} className="p-2 rounded-lg transition-all hover:scale-110 hover:text-red-500"
                        style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
