import { UserProfile, Zone, Assignment, InventoryItem, UserRole } from '../types';

// --- Mock Data ---

const INITIAL_PROFILE: UserProfile = {
  id: 'u_001',
  name: 'Student Alex',
  level: 3,
  xp: 450,
  xp_to_next_level: 1000,
  coins: 125,
  role: UserRole.STUDENT,
  equipped_skin: 'default_avatar'
};

const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'i_1', name: 'Health Potion', type: 'consumable', qty: 5, icon: '🧪', rarity: 'common' },
  { id: 'i_2', name: 'Cyber Helmet', type: 'cosmetic', qty: 1, icon: '🪖', rarity: 'rare' },
  { id: 'i_3', name: 'Data Chip', type: 'resource', qty: 12, icon: '💾', rarity: 'common' },
];

const MOCK_ZONES: Zone[] = [
  { id: 'z_1', name: 'The Ancient Library', description: 'History and Literature archives.', min_level: 1, subject_tag: 'History', image_url: 'https://picsum.photos/400/200?random=1', is_locked: false },
  { id: 'z_2', name: 'Quantum Lab', description: 'Advanced Physics and Chemistry.', min_level: 3, subject_tag: 'Science', image_url: 'https://picsum.photos/400/200?random=2', is_locked: false },
  { id: 'z_3', name: 'Number Citadel', description: 'Complex Calculus and Algebra.', min_level: 5, subject_tag: 'Math', image_url: 'https://picsum.photos/400/200?random=3', is_locked: true }, // User level 3 < 5
];

const MOCK_ASSIGNMENTS: Assignment[] = [
  {
    id: 'a_1',
    zone_id: 'z_1',
    title: 'The Fall of Rome',
    description: 'Analyze the primary causes for the fall of the Western Roman Empire.',
    reward_xp: 100,
    reward_coins: 50,
    due_date: '2023-11-15',
    status: 'available',
    json_spec: [
      { id: 'q1', text: 'Which year did Rome fall?', type: 'multiple-choice', options: ['476 AD', '1492 AD', '1066 AD', '300 BC'], correctAnswer: '476 AD' },
      { id: 'q2', text: 'Who was the last Roman Emperor?', type: 'short-answer', correctAnswer: 'Romulus Augustulus' }
    ]
  },
  {
    id: 'a_2',
    zone_id: 'z_2',
    title: 'Particle Physics 101',
    description: 'Identify subatomic particles.',
    reward_xp: 250,
    reward_coins: 100,
    due_date: '2023-11-20',
    status: 'available',
    json_spec: [
      { id: 'q1', text: 'What is the charge of an electron?', type: 'multiple-choice', options: ['Positive', 'Negative', 'Neutral', 'Variable'], correctAnswer: 'Negative' }
    ]
  }
];

// --- Simulation Services ---

export class MockBackend {
  private profile = { ...INITIAL_PROFILE };
  private inventory = [...INITIAL_INVENTORY];
  private assignments = [...MOCK_ASSIGNMENTS];

  async getProfile(): Promise<UserProfile> {
    return new Promise(resolve => setTimeout(() => resolve({ ...this.profile }), 400));
  }

  async getZones(): Promise<Zone[]> {
    return new Promise(resolve => setTimeout(() => {
        // Update locked status based on current profile level
        const updatedZones = MOCK_ZONES.map(z => ({
            ...z,
            is_locked: z.min_level > this.profile.level
        }));
        resolve(updatedZones);
    }, 400));
  }

  async getInventory(): Promise<InventoryItem[]> {
    return new Promise(resolve => setTimeout(() => resolve([...this.inventory]), 400));
  }

  async getAssignments(zoneId: string): Promise<Assignment[]> {
    return new Promise(resolve => setTimeout(() => {
        resolve(this.assignments.filter(a => a.zone_id === zoneId));
    }, 400));
  }

  async submitAssignment(assignmentId: string, answers: Record<string, string>): Promise<{ status: string }> {
    // Simulate N8N Webhook POST
    console.log(`[N8N Mock] Posting submission for ${assignmentId}`, answers);
    
    // Set status to grading
    const idx = this.assignments.findIndex(a => a.id === assignmentId);
    if (idx !== -1) {
        this.assignments[idx].status = 'grading';
    }
    
    return new Promise(resolve => setTimeout(() => resolve({ status: 'queued' }), 800));
  }

  // Simulate Polling for status
  async checkSubmissionStatus(assignmentId: string): Promise<'grading' | 'passed' | 'failed'> {
    return new Promise(resolve => setTimeout(() => {
        // Randomly pass or fail for demo purposes, biased towards pass
        const outcome = Math.random() > 0.3 ? 'passed' : 'failed';
        
        const idx = this.assignments.findIndex(a => a.id === assignmentId);
        if (idx !== -1) {
            // If passed, apply rewards if not already passed
            if (outcome === 'passed' && this.assignments[idx].status !== 'passed') {
                this.assignments[idx].status = 'passed';
                this.profile.xp += this.assignments[idx].reward_xp;
                this.profile.coins += this.assignments[idx].reward_coins;
                
                // Check Level Up
                if (this.profile.xp >= this.profile.xp_to_next_level) {
                    this.profile.level += 1;
                    this.profile.xp -= this.profile.xp_to_next_level;
                    this.profile.xp_to_next_level = Math.floor(this.profile.xp_to_next_level * 1.2);
                }
            } else if (outcome === 'failed') {
                this.assignments[idx].status = 'failed';
            }
        }
        resolve(outcome);
    }, 2000)); // 2 second "grading" time
  }

  async createAssignment(assignment: Assignment): Promise<void> {
      this.assignments.push(assignment);
      return Promise.resolve();
  }
}

export const backend = new MockBackend();
