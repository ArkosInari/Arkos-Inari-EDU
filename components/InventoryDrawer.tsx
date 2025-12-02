import React from 'react';
import { InventoryItem } from '../types';
import { X, Sword } from 'lucide-react';

interface InventoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: InventoryItem[];
}

const InventoryDrawer: React.FC<InventoryDrawerProps> = ({ isOpen, onClose, items }) => {
  return (
    <div className={`fixed inset-0 z-[60] ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}>
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`} 
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div 
        className={`
            absolute top-0 right-0 h-full w-80 bg-slate-900 border-l border-slate-700 shadow-2xl transform transition-transform duration-300 ease-out
            ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        <div className="p-4 border-b border-slate-800 flex justify-between items-center">
            <h2 className="font-display font-bold text-lg text-white">Inventory</h2>
            <button onClick={onClose} className="text-slate-400 hover:text-white">
                <X size={24} />
            </button>
        </div>
        
        <div className="p-4 space-y-3 overflow-y-auto h-[calc(100vh-64px)]">
            {items.map(item => (
                <div key={item.id} className="bg-slate-800 p-3 rounded-lg flex items-center gap-3 border border-slate-700">
                    <div className={`
                        w-12 h-12 rounded-lg flex items-center justify-center text-2xl bg-slate-700
                        ${item.rarity === 'legendary' ? 'border border-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.3)]' : ''}
                        ${item.rarity === 'epic' ? 'border border-purple-500' : ''}
                        ${item.rarity === 'rare' ? 'border border-blue-500' : ''}
                    `}>
                        {item.icon}
                    </div>
                    <div className="flex-1">
                        <h4 className="font-bold text-sm text-white">{item.name}</h4>
                        <p className="text-xs text-slate-400 capitalize">{item.type} • {item.rarity}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                        <span className="text-sm font-mono text-slate-300">x{item.qty}</span>
                        {item.type === 'cosmetic' && (
                            <button className="text-[10px] bg-slate-700 hover:bg-slate-600 text-white px-2 py-0.5 rounded transition-colors">
                                Equip
                            </button>
                        )}
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default InventoryDrawer;
