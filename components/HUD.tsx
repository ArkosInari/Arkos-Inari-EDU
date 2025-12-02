import React from 'react';
import { UserProfile } from '../types';
import { Backpack, Coins, Star, User } from 'lucide-react';

interface HUDProps {
  user: UserProfile;
  toggleInventory: () => void;
  toggleRole: () => void;
}

const HUD: React.FC<HUDProps> = ({ user, toggleInventory, toggleRole }) => {
  const progressPercent = Math.min(100, (user.xp / user.xp_to_next_level) * 100);

  return (
    <div className="fixed top-0 left-0 w-full z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-700 shadow-lg p-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Left: Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={toggleRole} title="Click to toggle Teacher/Student">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center font-display font-bold text-xl shadow-[0_0_15px_rgba(99,102,241,0.5)]">
            A
          </div>
          <div className="hidden md:block">
            <h1 className="font-display font-bold text-lg tracking-wider text-white">ARKOS INARI</h1>
            <p className="text-xs text-slate-400">EDU DASHBOARD</p>
          </div>
        </div>

        {/* Center: Stats */}
        <div className="flex-1 max-w-xl px-4 md:px-8">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-1">
             <span className="flex items-center gap-1 text-yellow-400"><Star size={14} /> LVL {user.level}</span>
             <span className="flex items-center gap-1 text-amber-300"><Coins size={14} /> {user.coins}</span>
          </div>
          <div className="relative h-4 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700">
            <div 
              className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-1000 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow-md">
              {user.xp} / {user.xp_to_next_level} XP
            </span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-4">
           {user.role === 'teacher' && (
               <span className="bg-red-500/20 text-red-300 px-2 py-1 rounded text-xs border border-red-500/50">
                   TEACHER MODE
               </span>
           )}
          <button 
            onClick={toggleInventory}
            className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-600 transition-colors relative group"
          >
            <Backpack className="text-slate-200 group-hover:text-white" size={20} />
          </button>
          <div className="w-10 h-10 rounded-full bg-slate-700 overflow-hidden border-2 border-slate-600">
             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} alt="Avatar" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HUD;