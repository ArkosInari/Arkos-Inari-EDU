import React, { useState } from 'react';
import { generateQuizQuestions } from '../services/geminiService';
import { backend } from '../services/mockBackend';
import { Zone, Assignment, QuestionSpec } from '../types';
import { Sparkles, Save, Loader2, Plus, Trash2 } from 'lucide-react';

interface TeacherDashboardProps {
  zones: Zone[];
  onAssignmentCreated: () => void;
  onExit: () => void;
}

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ zones, onAssignmentCreated, onExit }) => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [zoneId, setZoneId] = useState(zones[0]?.id || '');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [questions, setQuestions] = useState<QuestionSpec[]>([]);

  const handleGenerateAI = async () => {
    if (!topic) return;
    setLoading(true);
    try {
        const generated = await generateQuizQuestions(topic, difficulty, 3);
        setQuestions(generated);
        setStep(2);
    } catch (e) {
        alert("Failed to generate questions. Check console or API Key.");
    } finally {
        setLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    const newAssignment: Assignment = {
        id: `a_${Date.now()}`,
        zone_id: zoneId,
        title,
        description: desc,
        reward_xp: 200, // default
        reward_coins: 50,
        due_date: new Date().toISOString().split('T')[0],
        status: 'available',
        json_spec: questions
    };
    await backend.createAssignment(newAssignment);
    setLoading(false);
    onAssignmentCreated();
    alert("Assignment Published!");
    onExit();
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-slate-800 rounded-xl border border-slate-700 shadow-xl mt-6">
      <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-display font-bold text-white">Classroom Command Center</h2>
          <button onClick={onExit} className="text-slate-400 hover:text-white">Exit Teacher Mode</button>
      </div>

      {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1">Assignment Title</label>
                      <input 
                        className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white" 
                        value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Intro to Biology"
                      />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-400 mb-1">Target Zone</label>
                      <select 
                        className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white"
                        value={zoneId} onChange={e => setZoneId(e.target.value)}
                      >
                          {zones.map(z => <option key={z.id} value={z.id}>{z.name}</option>)}
                      </select>
                  </div>
              </div>

              <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Short Description</label>
                  <input 
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white" 
                    value={desc} onChange={e => setDesc(e.target.value)}
                  />
              </div>

              <div className="bg-indigo-900/20 border border-indigo-500/30 p-4 rounded-lg">
                  <h3 className="text-indigo-400 font-bold flex items-center gap-2 mb-4">
                      <Sparkles size={18} /> AI Question Generator
                  </h3>
                  <div className="flex gap-4">
                      <input 
                        className="flex-1 bg-slate-900 border border-slate-700 rounded p-2 text-white"
                        placeholder="Topic (e.g. 'Photosynthesis', 'The Civil War')"
                        value={topic} onChange={e => setTopic(e.target.value)}
                      />
                      <select 
                        className="bg-slate-900 border border-slate-700 rounded p-2 text-white"
                        value={difficulty} onChange={e => setDifficulty(e.target.value)}
                      >
                          <option>Easy</option>
                          <option>Medium</option>
                          <option>Hard</option>
                      </select>
                      <button 
                        onClick={handleGenerateAI}
                        disabled={loading || !topic}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 rounded font-bold flex items-center gap-2 disabled:opacity-50"
                      >
                          {loading ? <Loader2 className="animate-spin" /> : 'Generate'}
                      </button>
                  </div>
              </div>
          </div>
      )}

      {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
              <h3 className="text-lg font-bold text-white">Review Questions</h3>
              <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                  {questions.map((q, idx) => (
                      <div key={idx} className="bg-slate-900 p-4 rounded border border-slate-700 relative group">
                          <p className="font-medium text-white mb-2">{q.text}</p>
                          {q.type === 'multiple-choice' && (
                              <ul className="list-disc list-inside text-sm text-slate-400 pl-2">
                                  {q.options?.map(o => (
                                      <li key={o} className={o === q.correctAnswer ? 'text-green-400 font-bold' : ''}>{o}</li>
                                  ))}
                              </ul>
                          )}
                          {q.type === 'short-answer' && (
                              <p className="text-sm text-green-400">Answer: {q.correctAnswer}</p>
                          )}
                          <button 
                            className="absolute top-2 right-2 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => setQuestions(questions.filter((_, i) => i !== idx))}
                          >
                              <Trash2 size={16} />
                          </button>
                      </div>
                  ))}
              </div>
              
              <div className="flex justify-end gap-4">
                  <button onClick={() => setStep(1)} className="text-slate-400 hover:text-white">Back</button>
                  <button 
                    onClick={handleSave}
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded font-bold flex items-center gap-2"
                  >
                      {loading ? <Loader2 className="animate-spin" /> : <><Save size={18}/> Publish Assignment</>}
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};

export default TeacherDashboard;
