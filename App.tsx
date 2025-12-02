import React, { useEffect, useState, useCallback } from 'react';
import { backend } from './services/mockBackend';
import { UserProfile, Zone, Assignment, InventoryItem, UserRole } from './types';
import HUD from './components/HUD';
import WorldMap from './components/WorldMap';
import ZoneModal from './components/ZoneModal';
import QuestRunner from './components/QuestRunner';
import InventoryDrawer from './components/InventoryDrawer';
import TeacherDashboard from './components/TeacherDashboard';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  
  // Navigation State
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
  const [activeAssignments, setActiveAssignments] = useState<Assignment[]>([]);
  const [currentQuest, setCurrentQuest] = useState<Assignment | null>(null);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);
  const [isTeacherMode, setIsTeacherMode] = useState(false);

  const refreshData = useCallback(async () => {
    const [u, z, i] = await Promise.all([
      backend.getProfile(),
      backend.getZones(),
      backend.getInventory()
    ]);
    setUser(u);
    setZones(z);
    setInventory(i);
    
    // Refresh active assignment list if a zone is open
    if (selectedZone) {
       const assigns = await backend.getAssignments(selectedZone.id);
       setActiveAssignments(assigns);
    }
  }, [selectedZone]);

  useEffect(() => {
    refreshData().then(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEnterZone = async (zoneId: string) => {
    const zone = zones.find(z => z.id === zoneId);
    if (zone) {
      setSelectedZone(zone);
      const assigns = await backend.getAssignments(zoneId);
      setActiveAssignments(assigns);
    }
  };

  const handleStartQuest = (assignment: Assignment) => {
    setCurrentQuest(assignment);
  };

  const handleToggleRole = () => {
    if (user) {
        setUser({
            ...user,
            role: user.role === UserRole.STUDENT ? UserRole.TEACHER : UserRole.STUDENT
        });
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-indigo-500">
        <Loader2 className="animate-spin mb-4" size={48} />
        <h1 className="font-display text-xl tracking-widest">INITIALIZING ARKOS SYSTEM...</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 relative">
      
      {/* Top HUD */}
      <HUD 
        user={user} 
        toggleInventory={() => setIsInventoryOpen(true)} 
        toggleRole={handleToggleRole}
      />

      {/* Main Content Area */}
      {/* Added pt-20 to Teacher Mode only to account for fixed header */}
      {user.role === UserRole.TEACHER && isTeacherMode ? (
        <div className="pt-24 px-6">
            <TeacherDashboard 
                zones={zones} 
                onExit={() => setIsTeacherMode(false)}
                onAssignmentCreated={() => {
                    refreshData();
                    setIsTeacherMode(false);
                }} 
            />
        </div>
      ) : (
        <>
            {user.role === UserRole.TEACHER && (
                <div className="fixed bottom-6 right-6 z-40">
                    <button 
                        onClick={() => setIsTeacherMode(true)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-full shadow-lg border-2 border-indigo-400 flex items-center gap-2"
                    >
                        + Teacher Mode
                    </button>
                </div>
            )}
            {/* WorldMap is now full screen canvas */}
            <WorldMap zones={zones} onEnterZone={handleEnterZone} />
        </>
      )}

      {/* Modals & Drawers */}
      
      {/* Zone Details Modal */}
      {selectedZone && !currentQuest && (
        <ZoneModal 
          zone={selectedZone} 
          assignments={activeAssignments}
          onClose={() => setSelectedZone(null)}
          onStartAssignment={handleStartQuest}
        />
      )}

      {/* Active Quest Runner */}
      {currentQuest && (
        <QuestRunner 
          assignment={currentQuest}
          onClose={() => setCurrentQuest(null)}
          onRefreshProfile={refreshData}
        />
      )}

      {/* Inventory Sidebar */}
      <InventoryDrawer 
        isOpen={isInventoryOpen} 
        onClose={() => setIsInventoryOpen(false)} 
        items={inventory}
      />

    </div>
  );
};

export default App;