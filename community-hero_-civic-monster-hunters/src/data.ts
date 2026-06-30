import { CivicIssue, UserStats, LeaderboardEntry, PredictiveInsight } from './types';

// Let's use a central point in San Francisco for our hyperlocal radar map view
export const REFERENCE_LAT = 37.7749;
export const REFERENCE_LNG = -122.4194;

export const MOCK_ISSUES: CivicIssue[] = [
  {
    id: 'issue-1',
    issue_type: 'pothole',
    severity_score: 8,
    confidence_score: 95,
    description: 'A deep pothole is causing vehicles to swerve suddenly on the busy main avenue. It is about 1.5 feet wide and 6 inches deep, posing a severe threat to motorcycle riders and vehicle axles.',
    urgency_level: 'High',
    recommended_department: 'Department of Transportation',
    priority_level: 'High',
    community_impact_estimate: 'Prevents damage to approximately 250+ vehicles daily and reduces collision risks.',
    recommended_resolution: 'Excavate the damaged area, level the substrate, and apply a premium hot-mix asphalt patch with immediate compaction.',
    escalation_recommendation: 'Escalate to regional road safety crew if not patched within 48 hours.',
    estimated_resolution_timeline: '2 Days',
    xp_reward: 120,
    latitude: 37.7757,
    longitude: -122.4199,
    gps_accuracy: 5,
    image_url: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600',
    reports_count: 4,
    verification_count: 5,
    status: 'Verified',
    comments: [
      { id: 'c1', text: 'Almost hit this on my motorcycle this morning. Extremely dangerous!', created_at: '2026-06-28T09:15:00Z', author: 'Jane Ryder' },
      { id: 'c2', text: 'Reported this too, glad to see it merged here.', created_at: '2026-06-28T11:30:00Z', author: 'Mark S.' }
    ],
    verifications: [
      { id: 'v1', issue_id: 'issue-1', type: 'still_exists', comment: 'Confirmed. Still wide open and getting larger.', created_at: '2026-06-29T08:00:00Z' },
      { id: 'v2', issue_id: 'issue-1', type: 'still_exists', comment: 'Still active. Saw a car pop a tire here.', created_at: '2026-06-29T14:20:00Z' }
    ],
    created_at: '2026-06-27T14:32:00Z',
    updated_at: '2026-06-29T14:20:00Z'
  },
  {
    id: 'issue-2',
    issue_type: 'garbage accumulation',
    severity_score: 9,
    confidence_score: 98,
    description: 'Massive pile of commercial waste and household plastic bags dumped near the central market entrance. It is blocking the pedestrian walkway, emitting strong odors, and attracting pests.',
    urgency_level: 'Critical',
    recommended_department: 'Sanitation and Waste Management',
    priority_level: 'Critical',
    community_impact_estimate: 'Restores sanitary conditions for 1,200+ shoppers and vendors visiting the market daily.',
    recommended_resolution: 'Deploy a waste-clearance truck to remove all piles, pressure-wash the sidewalk with bio-friendly disinfectant, and install a civic warning sign with dummy camera.',
    escalation_recommendation: 'Escalate to environmental health department due to risk of pest infestation.',
    estimated_resolution_timeline: '24 Hours',
    xp_reward: 150,
    latitude: 37.7743,
    longitude: -122.4186,
    gps_accuracy: 4,
    image_url: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=600',
    reports_count: 8,
    verification_count: 12,
    status: 'In Progress',
    comments: [
      { id: 'c3', text: 'Smells horrible! It is blocking the wheelchair ramp too.', created_at: '2026-06-28T08:00:00Z', author: 'Elena G.' },
      { id: 'c4', text: 'Municipal truck was sighted here earlier inspectng it. Hopefully clearing soon.', created_at: '2026-06-29T10:15:00Z', author: 'Officer David' }
    ],
    verifications: [
      { id: 'v3', issue_id: 'issue-2', type: 'updated_photo', comment: 'Municipal workers are setting up barriers. Action is being taken!', created_at: '2026-06-29T10:30:00Z' }
    ],
    created_at: '2026-06-28T06:12:00Z',
    updated_at: '2026-06-29T10:30:00Z'
  },
  {
    id: 'issue-3',
    issue_type: 'broken streetlight',
    severity_score: 5,
    confidence_score: 92,
    description: 'An entire streetlight post is completely dark, creating a pitch-black blind spot on a residential lane intersection. Commuters feel unsafe walking home from the nearby bus stop.',
    urgency_level: 'Medium',
    recommended_department: 'Municipal Energy and Utilities',
    priority_level: 'Medium',
    community_impact_estimate: 'Provides night visibility and safety for ~150 residents residing on the residential lane.',
    recommended_resolution: 'Inspect electrical circuit connection, replace the burnt-out sodium bulb with an energy-efficient high-luminosity LED luminaire.',
    escalation_recommendation: 'Routine utility ticket assignment.',
    estimated_resolution_timeline: '5 Days',
    xp_reward: 80,
    latitude: 37.7753,
    longitude: -122.4189,
    gps_accuracy: 8,
    image_url: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&q=80&w=600',
    reports_count: 2,
    verification_count: 1,
    status: 'Reported',
    comments: [
      { id: 'c5', text: 'Very spooky walking here after 8 PM. Please fix!', created_at: '2026-06-29T21:00:00Z', author: 'Luna Forest' }
    ],
    verifications: [
      { id: 'v4', issue_id: 'issue-3', type: 'still_exists', comment: 'Yes, it was still pitch black tonight.', created_at: '2026-06-29T22:45:00Z' }
    ],
    created_at: '2026-06-29T19:40:00Z',
    updated_at: '2026-06-29T22:45:00Z'
  },
  {
    id: 'issue-4',
    issue_type: 'water leakage',
    severity_score: 6,
    confidence_score: 89,
    description: 'Clean drinking water is spraying from a fractured underground utility pipe near the park perimeter. It is flooding the sidewalk, creating mossy mud patches, and wasting clean resources.',
    urgency_level: 'Medium',
    recommended_department: 'Water and Sewerage Authority',
    priority_level: 'Medium',
    community_impact_estimate: 'Prevents waste of thousands of gallons of treated drinking water and stops walkway erosion.',
    recommended_resolution: 'Shut off the local street water valve, excavate the sidewalk section, sleeve or replace the cracked PVC water main, and restore sidewalk concrete.',
    escalation_recommendation: 'Escalate to emergency water desk if flow volume increases.',
    estimated_resolution_timeline: '3 Days',
    xp_reward: 90,
    latitude: 37.7742,
    longitude: -122.4201,
    gps_accuracy: 6,
    image_url: 'https://images.unsplash.com/photo-1542044896530-05d85be9b11a?auto=format&fit=crop&q=80&w=600',
    reports_count: 3,
    verification_count: 4,
    status: 'Resolved',
    comments: [
      { id: 'c6', text: 'Water flowing like a small creek here.', created_at: '2026-06-27T10:15:00Z', author: 'Clara Waters' },
      { id: 'c7', text: 'Update: Pipe replaced and leak is sealed! The sidewalk is a bit muddy but dry now.', created_at: '2026-06-29T11:00:00Z', author: 'Water Guardian (System)' }
    ],
    verifications: [
      { id: 'v5', issue_id: 'issue-4', type: 'resolved', comment: 'Marked as resolved. Saw the utility team finish cementing the walk.', created_at: '2026-06-29T11:00:00Z' }
    ],
    created_at: '2026-06-26T08:30:00Z',
    updated_at: '2026-06-29T11:00:00Z'
  },
  {
    id: 'issue-5',
    issue_type: 'blocked drain',
    severity_score: 7,
    confidence_score: 91,
    description: 'Stagnant rainwater is pooling deeply around the bus stop terminal because the storm drain grate is completely choked with compacted autumn leaves, street trash, and gravel silt.',
    urgency_level: 'High',
    recommended_department: 'Public Works & Drainage Division',
    priority_level: 'High',
    community_impact_estimate: 'Enables safe, dry transit boarding for over 450 bus commuters daily.',
    recommended_resolution: 'Clear the surface debris from the grate manually, pull the internal silt basket, flush the drain shaft using high-pressure vacuum lines, and clear nearby street gutters.',
    escalation_recommendation: 'Prioritize before forecasted heavy rain on Wednesday.',
    estimated_resolution_timeline: '3 Days',
    xp_reward: 100,
    latitude: 37.7761,
    longitude: -122.4206,
    gps_accuracy: 7,
    image_url: 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&q=80&w=600',
    reports_count: 1,
    verification_count: 0,
    status: 'Reported',
    comments: [],
    verifications: [],
    created_at: '2026-06-29T15:10:00Z',
    updated_at: '2026-06-29T15:10:00Z'
  }
];

export const MOCK_USER_STATS: UserStats = {
  xp: 1450,
  level: 6,
  title: 'Community Helper',
  reports_submitted: 12,
  verifications_completed: 18,
  community_impact_score: 320,
  badges: [
    {
      id: 'badge-1',
      name: 'First Responder',
      description: 'Reported your first hyperlocal civic issue.',
      icon: 'AlertCircle',
      unlocked_at: '2026-06-15T10:00:00Z'
    },
    {
      id: 'badge-2',
      name: 'Eagle Eye',
      description: 'Completed 10 successful verifications on existing reports.',
      icon: 'Eye',
      unlocked_at: '2026-06-22T14:30:00Z'
    },
    {
      id: 'badge-3',
      name: 'Water Guardian',
      description: 'Resolved or reported critical water leakages.',
      icon: 'Droplet',
      unlocked_at: '2026-06-27T11:00:00Z'
    }
  ]
};

export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'l1', name: 'Alex Cooper', level: 14, xp: 4800, reports_submitted: 34, community_impact_score: 1100 },
  { id: 'l2', name: 'Marcus Sterling', level: 12, xp: 3900, reports_submitted: 28, community_impact_score: 850 },
  { id: 'l3', name: 'Elena Rostova', level: 9, xp: 2600, reports_submitted: 19, community_impact_score: 540 },
  { id: 'l4', name: 'ashimasaksenaa (You)', level: 6, xp: 1450, reports_submitted: 12, community_impact_score: 320 },
  { id: 'l5', name: 'David Kim', level: 5, xp: 1120, reports_submitted: 8, community_impact_score: 210 },
  { id: 'l6', name: 'Clara Vance', level: 4, xp: 950, reports_submitted: 7, community_impact_score: 180 }
];

export const MOCK_PREDICTIVE_INSIGHTS: PredictiveInsight[] = [
  {
    id: 'p1',
    hotspot_type: 'recurring',
    issue_type: 'garbage accumulation',
    confidence_level: 94,
    reason: 'Garbage accumulation hotspot identified because 6 similar reports have been submitted and merged near the Central Market entrance within the past 30 days.',
    suggested_preventive_action: 'Recommend placing permanent heavy-duty waste bins, implementing security cameras, and shifting public collection times to market peak hours.',
    reports_count: 6,
    latitude: 37.7743,
    longitude: -122.4186
  },
  {
    id: 'p2',
    hotspot_type: 'emerging',
    issue_type: 'pothole',
    confidence_level: 82,
    reason: 'Emerging hotspot: 3 road damage reports submitted near the main avenue intersection within the last 7 days, indicating accelerated asphalt deterioration.',
    suggested_preventive_action: 'Coordinate with DOT for full road resurfacing rather than sequential isolated spot-patching.',
    reports_count: 3,
    latitude: 37.7757,
    longitude: -122.4199
  },
  {
    id: 'p3',
    hotspot_type: 'critical',
    issue_type: 'broken streetlight',
    confidence_level: 97,
    reason: 'Critical area identified: multiple lighting failures reported over a 300-meter dark zone, statistically correlated with higher nighttime pedestrian security complaints.',
    suggested_preventive_action: 'Upgrade neighborhood wiring lines, install smart LED streetlights connected to the primary grid, and coordinate extra police patrols.',
    reports_count: 11,
    latitude: 37.7751,
    longitude: -122.4182
  }
];
