import React from 'react';
import { Zone, Assignment } from '../types';
import { X, Scroll, Clock, Trophy, CheckCircle, AlertCircle } from 'lucide-react';

interface ZoneModalProps {
  zone: Zone;
  assignments: Assignment[];
  onClose: () => void;
  onStartAssignment: (assignment: Assignment) => void;
}

const ZoneModal: React.FC<ZoneModalProps> = ({ zone, assignments, onClose, onStartAssignment }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 w-full max-w-4xl max-h-[90vh] rounded-2xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="relative h-48 flex-shrink-0">
            <img src={zone.image_url} className="w-full h-full object-cover opacity-50" alt={zone.name} />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
            <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
            >
                <X size={24} />
            </button>
            <div className="absolute bottom-6 left-6">
                <h2 className="text-3xl font-display font-bold text-white mb-1">{zone.name}</h2>
                <p className="text-slate-300">{zone.description}</p>
            </div>
        </div>

        {/* Quest Board */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-900">
            <div className="flex items-center gap-2 mb-6">
                <Scroll className="text-yellow-500" />
                <h3 className="text-xl font-bold text-white">NPC Questboard</h3>
            </div>

            <div className="space-y-4">
                {assignments.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                        No active quests in this zone currently.
                    </div>
                ) : (
                    assignments.map(assign => (
                        <div key={assign.id} className="bg-slate-800 rounded-xl p-4 border border-slate-700 flex flex-col md:flex-row items-start md:items-center gap-4 hover:border-slate-600 transition-colors">
                            
                            {/* Status Icon */}
                            <div className="flex-shrink-0 mt-1 md:mt-0">
                                {assign.status === 'passed' && <CheckCircle className="text-green-500" size={24} />}
                                {assign.status === 'failed' && <AlertCircle className="text-red-500" size={24} />}
                                {(assign.status === 'available' || assign.status === 'in-progress') && <div className="w-6 h-6 rounded-full border-2 border-slate-600" />}
                                {assign.status === 'grading' && <div className="w-6 h-6 rounded-full border-2 border-t-yellow-500 border-slate-600 animate-spin" />}
                            </div>

                            {/* Details */}
                            <div className="flex-1">
                                <h4 className="text-lg font-bold text-white">{assign.title}</h4>
                                <p className="text-sm text-slate-400 mb-2">{assign.description}</p>
                                <div className="flex flex-wrap gap-4 text-xs font-medium">
                                    <span className="flex items-center gap-1 text-yellow-400 bg-yellow-400/10 px-2 py-1 rounded">
                                        <Trophy size={12} /> {assign.reward_xp} XP
                                    </span>
                                    <span className="flex items-center gap-1 text-slate-400">
                                        <Clock size={12} /> Due: {assign.due_date}
                                    </span>
                                </div>
                            </div>

                            {/* Action */}
                            <button
                                onClick={() => onStartAssignment(assign)}
                                disabled={assign.status === 'grading' || assign.status === 'passed'}
                                className={`
                                    px-6 py-2 rounded-lg font-bold whitespace-nowrap transition-all
                                    ${assign.status === 'passed' 
                                        ? 'bg-green-500/10 text-green-400 border border-green-500/50' 
                                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg'
                                    }
                                    disabled:opacity-50 disabled:cursor-not-allowed
                                `}
                            >
                                {assign.status === 'passed' ? 'Completed' : assign.status === 'grading' ? 'Grading...' : 'Start Quest'}
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>

      </div>
    </div>
  );
};

export default ZoneModal;
