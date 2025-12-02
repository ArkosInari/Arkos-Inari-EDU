export enum UserRole {
  STUDENT = 'student',
  TEACHER = 'teacher'
}

export interface UserProfile {
  id: string;
  name: string;
  level: number;
  xp: number;
  xp_to_next_level: number;
  coins: number;
  role: UserRole;
  equipped_skin?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  type: 'cosmetic' | 'consumable' | 'resource';
  qty: number;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface Zone {
  id: string;
  name: string;
  description: string;
  min_level: number;
  subject_tag: string; // e.g., 'Math', 'Science'
  image_url: string;
  is_locked: boolean;
}

export type QuestionType = 'multiple-choice' | 'short-answer';

export interface QuestionSpec {
  id: string;
  text: string;
  type: QuestionType;
  options?: string[]; // for multiple-choice
  correctAnswer?: string; // used for simple client-side checks or teacher reference
}

export interface Assignment {
  id: string;
  zone_id: string;
  title: string;
  description: string;
  reward_xp: number;
  reward_coins: number;
  due_date: string;
  json_spec: QuestionSpec[];
  status: 'available' | 'in-progress' | 'grading' | 'passed' | 'failed';
}

export interface SubmissionPayload {
  student_id: string;
  assignment_id: string;
  answers: Record<string, string>;
}
