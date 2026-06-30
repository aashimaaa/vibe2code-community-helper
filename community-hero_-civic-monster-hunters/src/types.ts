export interface CivicVerification {
  id: string;
  issue_id: string;
  type: 'still_exists' | 'updated_photo' | 'resolved' | 'comment';
  comment: string;
  image_url?: string;
  created_at: string;
}

export interface Comment {
  id: string;
  text: string;
  created_at: string;
  author: string;
}

export interface CivicIssue {
  id: string;
  issue_type: string;
  severity_score: number;
  confidence_score: number;
  description: string;
  urgency_level: string;
  recommended_department: string;
  priority_level: 'Low' | 'Medium' | 'High' | 'Critical';
  community_impact_estimate: string;
  recommended_resolution: string;
  escalation_recommendation: string;
  estimated_resolution_timeline: string;
  xp_reward: number;
  
  // Geolocation
  latitude: number;
  longitude: number;
  gps_accuracy: number;
  
  // Asset
  image_url: string;
  
  // Status and counters
  reports_count: number;
  verification_count: number;
  status: 'Reported' | 'Verified' | 'In Progress' | 'Resolved';
  
  // Linked items
  comments: Comment[];
  verifications: CivicVerification[];
  created_at: string;
  updated_at: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // lucide icon name
  unlocked_at: string;
}

export interface UserStats {
  xp: number;
  level: number;
  title: string;
  reports_submitted: number;
  verifications_completed: number;
  community_impact_score: number;
  badges: Badge[];
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  level: number;
  xp: number;
  reports_submitted: number;
  community_impact_score: number;
}

export interface PredictiveInsight {
  id: string;
  hotspot_type: 'emerging' | 'recurring' | 'critical';
  issue_type: string;
  confidence_level: number;
  reason: string;
  suggested_preventive_action: string;
  reports_count: number;
  latitude: number;
  longitude: number;
}

export interface GeminiResponse {
  is_civic_issue: boolean;
  issue_type: string;
  severity_score: number;
  confidence_score: number;
  description: string;
  urgency_level: string;
  recommended_department: string;
  priority_level: 'Low' | 'Medium' | 'High' | 'Critical';
  community_impact_estimate: string;
  recommended_resolution: string;
  escalation_recommendation: string;
  estimated_resolution_timeline: string;
  xp_reward: number;
}
