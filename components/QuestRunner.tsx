import React, { useState, useEffect } from 'react';
import { Assignment } from '../types';
import { backend } from '../services/mockBackend';
import { X, Send, CheckCircle2, Loader2 } from 'lucide-react';

interface QuestRunnerProps {
  assignment: Assignment;
  onClose: () => void;
  onRefreshProfile: () => void; // Trigger XP update in HUD
}

const QuestRunner: React.FC<QuestRunnerProps> = ({ assignment, onClose, onRefreshProfile }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [status, setStatus] = useState(assignment.status); // local status for immediate feedback
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Poll for status changes if we are in grading state
  useEffect(() => {
    let interval: any;
    if (status === 'grading') {
        interval = setInterval(async () => {
            const newStatus = await backend.checkSubmissionStatus(assignment.id);
            if (newStatus !== 'grading') {
                setStatus(newStatus);
                if (newStatus === 'passed') {
                    onRefreshProfile(); // Update HUD
                }
                clearInterval(interval);
            }
        }, 1000);
    }
    return () => clearInterval(interval);
  }, [status, assignment.id, onRefreshProfile]);

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    await backend.submitAssignment(assignment.id, answers);
    setStatus('grading');
    setIsSubmitting(false);
  };

  const isCompleted = status === 'passed';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="bg-slate-900 w-full max-w-2xl rounded-2xl border border-indigo-500/30 shadow-[0_0_50px_rgba(79,70,229,0.2)] overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900">
            <div>
                <h2 className="text-xl font-display font-bold text-white">{assignment.title}</h2>
                <span className={`text-xs px-2 py-0.5 rounded uppercase font-bold tracking-wider ${
                    status === 'passed' ? 'bg-green-500/20 text-green-400' : 
                    status === 'grading' ? 'bg-yellow-500/20 text-yellow-400' :
                    status === 'failed' ? 'bg-red-500/20 text-red-400' : 'bg-slate-700 text-slate-400'
                }`}>
                    {status}
                </span>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                <X size={24} />
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {status === 'passed' ? (
                <div className="flex flex-col items-center justify-center h-64 text-center animate-in zoom-in duration-300">
                    <CheckCircle2 size={80} className="text-green-500 mb-4" />
                    <h3 className="text-3xl font-bold text-white mb-2">Quest Completed!</h3>
                    <p className="text-slate-400">You earned {assignment.reward_xp} XP and {assignment.reward_coins} Coins.</p>
                </div>
            ) : (
                assignment.json_spec.map((q, index) => (
                    <div key={q.id} className="space-y-3">
                        <p className="text-slate-200 font-medium text-lg">
                            <span className="text-indigo-500 font-bold mr-2">#{index + 1}</span>
                            {q.text}
                        </p>

                        {q.type === 'multiple-choice' && q.options && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {q.options.map(opt => (
                                    <button
                                        key={opt}
                                        onClick={() => status === 'available' || status === 'failed' ? handleAnswerChange(q.id, opt) : null}
                                        disabled={status === 'grading' || status === 'passed'}
                                        className={`
                                            p-3 rounded-lg border text-left transition-all
                                            ${answers[q.id] === opt 
                                                ? 'bg-indigo-600 border-indigo-500 text-white' 
                                                : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750'
                                            }
                                        `}
                                    >
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        )}

                        {q.type === 'short-answer' && (
                            <input 
                                type="text"
                                value={answers[q.id] || ''}
                                onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                                disabled={status === 'grading' || status === 'passed'}
                                placeholder="Type your answer here..."
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        )}
                    </div>
                ))
            )}
        </div>

        {/* Footer */}
        {!isCompleted && (
            <div className="p-6 border-t border-slate-800 bg-slate-900 flex justify-end">
                <button
                    onClick={handleSubmit}
                    disabled={status === 'grading' || isSubmitting || Object.keys(answers).length < assignment.json_spec.length}
                    className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 text-white px-8 py-3 rounded-lg font-bold flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20"
                >
                    {isSubmitting || status === 'grading' ? (
                        <>
                            <Loader2 className="animate-spin" size={20} /> Grading...
                        </>
                    ) : (
                        <>
                            Submit Answers <Send size={20} />
                        </>
                    )}
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default QuestRunner;
