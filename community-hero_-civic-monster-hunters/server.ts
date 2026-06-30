import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { CivicIssue, CivicVerification, UserStats, LeaderboardEntry, PredictiveInsight, Comment } from './src/types';
import { MOCK_ISSUES, MOCK_USER_STATS, MOCK_LEADERBOARD, MOCK_PREDICTIVE_INSIGHTS, REFERENCE_LAT, REFERENCE_LNG } from './src/data';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Set high limit for base64 image uploads
app.use(express.json({ limit: '15mb' }));

// ----------------------------------------------------
// IN-MEMORY DATA STORE
// ----------------------------------------------------
let activeIssues: CivicIssue[] = [...MOCK_ISSUES];
let currentUserStats: UserStats = { ...MOCK_USER_STATS };
let leaderboard: LeaderboardEntry[] = [...MOCK_LEADERBOARD];
let predictiveInsights: PredictiveInsight[] = [...MOCK_PREDICTIVE_INSIGHTS];

// Helper to calculate distance between two coordinates in meters
function getDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// ----------------------------------------------------
// MOCK AI GENERATOR (Fallback when API key is missing)
// ----------------------------------------------------
function getMockCivicInsight(category: string): any {
  const defaults: Record<string, any> = {
    pothole: {
      issue_type: 'pothole',
      severity_score: 7,
      confidence_score: 95,
      description: 'A deep fissure and crumbling asphalt layer forming a significant pothole in the active driving lane. This damage presents an immediate danger to traffic safety, suspension alignment, and micro-mobility riders.',
      urgency_level: 'High',
      recommended_department: 'Department of Transportation',
      priority_level: 'High',
      community_impact_estimate: 'Restores safe street flow for 350+ daily motorists, preventing potential alignment and tire destruction.',
      recommended_resolution: 'Excavate the debris, spray a sticky liquid asphalt tack coat, fill with hot asphalt mix, and roll-compact flush with the surrounding pavement.',
      escalation_recommendation: 'Escalate if water continues to accumulate, as thermal expansion will triple the pothole volume.',
      estimated_resolution_timeline: '3 Days',
      xp_reward: 100
    },
    'garbage accumulation': {
      issue_type: 'garbage accumulation',
      severity_score: 8,
      confidence_score: 98,
      description: 'Piles of loose garbage bags, wet cardboard, and scattered food waste packaging overflowing onto the public walkway. This hazard attracts flies, blocks pedestrian pathways, and pollutes local drainage.',
      urgency_level: 'High',
      recommended_department: 'Sanitation and Waste Management',
      priority_level: 'High',
      community_impact_estimate: 'Clears the pedestrian path and restores public hygiene for 500+ local residents and visitors.',
      recommended_resolution: 'Deploy a waste collection crew to manually clear the piles, wash down the sidewalk flagstones with eco-friendly sanitizing spray, and place standard public bins.',
      escalation_recommendation: 'Escalate to sanitation enforcement if illegal dumping signs are ignored.',
      estimated_resolution_timeline: '24 Hours',
      xp_reward: 120
    },
    'water leakage': {
      issue_type: 'water leakage',
      severity_score: 6,
      confidence_score: 92,
      description: 'Pressurized water bubbling and seeping from a compromised underground joint or pipe crack. Clean water is forming static pooling streams across the concrete path.',
      urgency_level: 'Medium',
      recommended_department: 'Water and Sewerage Authority',
      priority_level: 'Medium',
      community_impact_estimate: 'Saves an estimated 4,000 gallons of treated drinking water daily and stops foundation seepage.',
      recommended_resolution: 'Shut off the localized block water ring, excavate the sidewalk section carefully, replace the damaged pipe sleeve, and patch the concrete surface.',
      escalation_recommendation: 'Escalate to emergency repair within 12 hours if water pressure begins undermining the street soil.',
      estimated_resolution_timeline: '2 Days',
      xp_reward: 90
    },
    'broken streetlight': {
      issue_type: 'broken streetlight',
      severity_score: 5,
      confidence_score: 94,
      description: 'A completely inactive municipal streetlight fixture, leading to an unsafe dark zone along the walkway. Pedestrians feel exposed and vehicle visibility is drastically reduced.',
      urgency_level: 'Medium',
      recommended_department: 'Municipal Energy and Utilities',
      priority_level: 'Medium',
      community_impact_estimate: 'Provides night illumination and security for ~200 pedestrians and nearby houses.',
      recommended_resolution: 'Check the overhead supply circuit, replace the dead bulb with a high-durability LED luminaire, and clean the glass cover.',
      escalation_recommendation: 'Routine grid issue; escalate only if multiple lamps on the block fail concurrently.',
      estimated_resolution_timeline: '5 Days',
      xp_reward: 80
    },
    'blocked drain': {
      issue_type: 'blocked drain',
      severity_score: 7,
      confidence_score: 90,
      description: 'A storm drain grate completely clogged by street litter, silt, and dry leaves. Runoff water is building up, submerging the curb, and flooding the pedestrian crossing.',
      urgency_level: 'High',
      recommended_department: 'Public Works & Drainage Division',
      priority_level: 'High',
      community_impact_estimate: 'Prevents localized storm pooling and safeguards dry transit boarding for 300+ commuters.',
      recommended_resolution: 'Perform manual raking of the grate cover, pull the internal catch basket to discard debris, and flush the channel with high-pressure water.',
      escalation_recommendation: 'Prioritize prior to any predicted storm system to avoid wide-scale block flooding.',
      estimated_resolution_timeline: '3 Days',
      xp_reward: 100
    }
  };

  const selected = defaults[category.toLowerCase()] || defaults['pothole'];
  return {
    is_civic_issue: true,
    ...selected
  };
}

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// Get current state of all issues
app.get('/api/issues', (req, res) => {
  res.json({ status: 'success', data: activeIssues });
});

// Get user stats
app.get('/api/user-stats', (req, res) => {
  res.json({ status: 'success', data: currentUserStats });
});

// Get leaderboard
app.get('/api/leaderboard', (req, res) => {
  res.json({ status: 'success', data: leaderboard });
});

// Get predictive insights
app.get('/api/predictive-insights', (req, res) => {
  res.json({ status: 'success', data: predictiveInsights });
});

// Post a new civic issue report (with Gemini analysis)
app.post('/api/issues', async (req, res) => {
  try {
    const { image, mimeType, latitude, longitude, gpsAccuracy, reportMode, categoryFallback } = req.body;

    if (!image) {
      return res.status(400).json({ status: 'error', message: 'An image is required to submit a report.' });
    }

    const lat = Number(latitude) || REFERENCE_LAT;
    const lng = Number(longitude) || REFERENCE_LNG;
    const accuracy = Number(gpsAccuracy) || 5;

    let analysisResult: any = null;
    let isMock = false;

    // Check if real Gemini key is configured
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    const isKeyConfigured = apiKey && 
      apiKey !== 'MY_GEMINI_API_KEY' && 
      apiKey !== 'YOUR_GEMINI_API_KEY' && 
      apiKey !== 'YOUR_API_KEY' &&
      apiKey !== 'undefined' && 
      apiKey !== 'null' && 
      !apiKey.startsWith('YOUR_') &&
      apiKey.length > 15;

    if (isKeyConfigured) {
      try {
        const ai = new GoogleGenAI({
          apiKey: apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });

        const imagePart = {
          inlineData: {
            mimeType: mimeType || 'image/jpeg',
            data: image.replace(/^data:image\/\w+;base64,/, '') // strip prefix if present
          }
        };

        const systemPrompt = `You are the ultimate Civic Operations Agent, tasked with evaluating reported issues to help clean and repair a city.
        First, strictly decide whether the image contains a real civic or public infrastructure issue (pothole, garbage accumulation, water leakage, broken streetlight, damaged road, damaged footpath, blocked drain, sewage overflow, illegal dumping, fallen tree, open manhole, public infrastructure damage).
        Reject selfies, faces, people posing, pets, food, indoor scenes, landscapes without problems, screenshots, or random objects.
        If it is not a valid civic issue, set is_civic_issue: false.
        Otherwise, set is_civic_issue: true, extract the details, estimate severity (1-10), estimate confidence (0-100), and write a professional resolution plan. Output MUST follow the requested JSON schema.`;

        const responseSchema = {
          type: Type.OBJECT,
          properties: {
            is_civic_issue: { type: Type.BOOLEAN, description: "Whether the image contains a valid civic issue." },
            issue_type: { type: Type.STRING, description: "pothole, garbage accumulation, water leakage, broken streetlight, damaged road, damaged footpath, blocked drain, sewage overflow, illegal dumping, fallen tree, open manhole, public infrastructure damage, or other civic issue." },
            severity_score: { type: Type.INTEGER, description: "Severity score from 1 to 10." },
            confidence_score: { type: Type.INTEGER, description: "Confidence score from 0 to 100." },
            description: { type: Type.STRING, description: "Detailed description of the issue." },
            urgency_level: { type: Type.STRING, description: "Low, Medium, High, or Critical." },
            recommended_department: { type: Type.STRING, description: "The department assigned to fix this." },
            priority_level: { type: Type.STRING, description: "Low, Medium, High, or Critical." },
            community_impact_estimate: { type: Type.STRING, description: "Explanation of people helped by repair." },
            recommended_resolution: { type: Type.STRING, description: "A detailed professional engineering plan." },
            escalation_recommendation: { type: Type.STRING, description: "Escalation rules." },
            estimated_resolution_timeline: { type: Type.STRING, description: "E.g. 24 Hours, 2 Days, 5 Days, etc." },
            xp_reward: { type: Type.INTEGER, description: "XP to award (between 50 and 150)." }
          },
          required: [
            "is_civic_issue", "issue_type", "severity_score", "confidence_score", "description",
            "urgency_level", "recommended_department", "priority_level", "community_impact_estimate",
            "recommended_resolution", "escalation_recommendation", "estimated_resolution_timeline", "xp_reward"
          ]
        };

        const apiCallPromise = ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: [
            imagePart,
            { text: "Examine this image and analyze the civic problem. Perform image understanding, issue validation, classification, severity estimation, urgency scoring, department assignment, duplicate report reasoning, priority scoring, community impact estimation, and generate a professional recommended resolution plan." }
          ],
          config: {
            systemInstruction: systemPrompt,
            responseMimeType: "application/json",
            responseSchema: responseSchema
          }
        });

        // Fail-safe 8-second timeout to prevent the user from being stuck on the loading screen
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Gemini API call timed out after 8 seconds')), 8000)
        );

        const response = await Promise.race([apiCallPromise, timeoutPromise]);

        if (response.text) {
          analysisResult = JSON.parse(response.text.trim());
        } else {
          throw new Error("No text returned from Gemini");
        }
      } catch (geminiError) {
        console.error('Gemini API call failed, falling back to mock generator:', geminiError);
        isMock = true;
        analysisResult = getMockCivicInsight(categoryFallback || 'pothole');
      }
    } else {
      isMock = true;
      analysisResult = getMockCivicInsight(categoryFallback || 'pothole');
    }

    // Guard 1: Verify is_civic_issue is true
    if (!analysisResult || !analysisResult.is_civic_issue) {
      return res.json({
        status: 'rejected',
        message: 'No civic issue detected. Please capture a public infrastructure problem such as a pothole, garbage pile, water leakage, broken streetlight, or damaged road.',
        is_mock: isMock
      });
    }

    // Guard 2: Verify confidence is above 70%
    if (analysisResult.confidence_score < 70) {
      return res.json({
        status: 'rejected',
        message: 'Image unclear. Please upload a clearer photo of the civic issue.',
        is_mock: isMock
      });
    }

    // ----------------------------------------------------
    // DUPLICATE REPORT CLUSTERING (within 200 meters)
    // ----------------------------------------------------
    const duplicateThresholdMeters = 200;
    let mergedIssue: CivicIssue | null = null;

    for (const issue of activeIssues) {
      if (issue.status !== 'Resolved' && issue.issue_type.toLowerCase() === analysisResult.issue_type.toLowerCase()) {
        const distance = getDistanceInMeters(lat, lng, issue.latitude, issue.longitude);
        if (distance <= duplicateThresholdMeters) {
          mergedIssue = issue;
          break;
        }
      }
    }

    if (mergedIssue) {
      // Merge report into existing issue
      mergedIssue.reports_count += 1;
      mergedIssue.verification_count += 1;
      // Increase stats based on duplicate guidelines
      mergedIssue.confidence_score = Math.min(100, mergedIssue.confidence_score + 2);
      
      // Upgrade priority score or priority level if it gets many reports
      if (mergedIssue.reports_count >= 5) {
        mergedIssue.priority_level = 'Critical';
        mergedIssue.urgency_level = 'Critical';
      } else if (mergedIssue.reports_count >= 3) {
        mergedIssue.priority_level = 'High';
        mergedIssue.urgency_level = 'High';
      }

      mergedIssue.updated_at = new Date().toISOString();
      
      // Add a automatic system merge comment
      const commentId = 'comment-merge-' + Date.now();
      mergedIssue.comments.push({
        id: commentId,
        text: `Duplicate report submitted from coordinates [${lat.toFixed(5)}, ${lng.toFixed(5)}]. Successfully merged with this issue. Reports count updated to ${mergedIssue.reports_count}.`,
        created_at: new Date().toISOString(),
        author: 'Gemini Civic Agent'
      });

      // Update User Stats (for the reporter)
      const bonusXP = reportMode === 'hero' ? 20 : 10;
      const earnedXP = analysisResult.xp_reward + bonusXP;
      currentUserStats.xp += earnedXP;
      currentUserStats.reports_submitted += 1;
      currentUserStats.community_impact_score += 15; // 15 points for duplicate reporting

      // Check level ups
      // simple calculation: 300 XP per level
      const newLevel = Math.floor(currentUserStats.xp / 300) + 1;
      if (newLevel > currentUserStats.level) {
        currentUserStats.level = newLevel;
        if (newLevel >= 10) currentUserStats.title = 'Community Hero';
        else if (newLevel >= 5) currentUserStats.title = 'Community Helper';
      }

      // Sync leaderboard
      const userIndex = leaderboard.findIndex(l => l.name.includes('(You)'));
      if (userIndex !== -1) {
        leaderboard[userIndex].level = currentUserStats.level;
        leaderboard[userIndex].xp = currentUserStats.xp;
        leaderboard[userIndex].reports_submitted = currentUserStats.reports_submitted;
        leaderboard[userIndex].community_impact_score = currentUserStats.community_impact_score;
        // Sort leaderboard
        leaderboard.sort((a, b) => b.xp - a.xp);
      }

      // Regenerate Predictive Insights based on the new report count clustering
      recomputePredictiveInsights();

      return res.json({
        status: 'merged',
        message: 'Report merged with existing community issue.',
        data: mergedIssue,
        is_mock: isMock,
        xp_earned: earnedXP,
        community_impact_added: 15
      });
    } else {
      // Create a brand new report
      const newId = 'issue-' + Date.now();
      const newIssue: CivicIssue = {
        id: newId,
        issue_type: analysisResult.issue_type,
        severity_score: analysisResult.severity_score,
        confidence_score: analysisResult.confidence_score,
        description: analysisResult.description,
        urgency_level: analysisResult.urgency_level,
        recommended_department: analysisResult.recommended_department,
        priority_level: analysisResult.priority_level,
        community_impact_estimate: analysisResult.community_impact_estimate,
        recommended_resolution: analysisResult.recommended_resolution,
        escalation_recommendation: analysisResult.escalation_recommendation,
        estimated_resolution_timeline: analysisResult.estimated_resolution_timeline,
        xp_reward: analysisResult.xp_reward,
        latitude: lat,
        longitude: lng,
        gps_accuracy: accuracy,
        image_url: image, // Store the uploaded base64 data
        reports_count: 1,
        verification_count: 0,
        status: 'Reported',
        comments: [
          {
            id: 'comment-init-' + Date.now(),
            text: `Civic issue reported and verified by Gemini AI. Severity: ${analysisResult.severity_score}/10. Priority: ${analysisResult.priority_level}. Department assigned: ${analysisResult.recommended_department}.`,
            created_at: new Date().toISOString(),
            author: 'Gemini Civic Agent'
          }
        ],
        verifications: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      activeIssues.unshift(newIssue);

      // Update User Stats
      const bonusXP = reportMode === 'hero' ? 20 : 0;
      const earnedXP = analysisResult.xp_reward + bonusXP;
      currentUserStats.xp += earnedXP;
      currentUserStats.reports_submitted += 1;
      currentUserStats.community_impact_score += 30; // 30 points for a new report

      const newLevel = Math.floor(currentUserStats.xp / 300) + 1;
      if (newLevel > currentUserStats.level) {
        currentUserStats.level = newLevel;
        if (newLevel >= 10) currentUserStats.title = 'Community Hero';
        else if (newLevel >= 5) currentUserStats.title = 'Community Helper';
      }

      // Sync leaderboard
      const userIndex = leaderboard.findIndex(l => l.name.includes('(You)'));
      if (userIndex !== -1) {
        leaderboard[userIndex].level = currentUserStats.level;
        leaderboard[userIndex].xp = currentUserStats.xp;
        leaderboard[userIndex].reports_submitted = currentUserStats.reports_submitted;
        leaderboard[userIndex].community_impact_score = currentUserStats.community_impact_score;
        // Sort leaderboard
        leaderboard.sort((a, b) => b.xp - a.xp);
      }

      // Regenerate Predictive Insights
      recomputePredictiveInsights();

      return res.json({
        status: 'created',
        message: 'New community issue created.',
        data: newIssue,
        is_mock: isMock,
        xp_earned: earnedXP,
        community_impact_added: 30
      });
    }
  } catch (error: any) {
    console.error('Error reporting issue:', error);
    res.status(500).json({ status: 'error', message: error.message || 'An internal error occurred.' });
  }
});

// Post a verification for an existing issue
app.post('/api/verify', (req, res) => {
  try {
    const { issue_id, type, comment, image_url } = req.body;

    if (!issue_id || !type) {
      return res.status(400).json({ status: 'error', message: 'Issue ID and verification type are required.' });
    }

    const issue = activeIssues.find(i => i.id === issue_id);
    if (!issue) {
      return res.status(404).json({ status: 'error', message: 'Issue not found.' });
    }

    const verificationId = 'v-' + Date.now();
    const newVerification: CivicVerification = {
      id: verificationId,
      issue_id,
      type,
      comment: comment || 'Verified by community member.',
      image_url,
      created_at: new Date().toISOString()
    };

    issue.verifications.push(newVerification);
    issue.verification_count += 1;
    issue.confidence_score = Math.min(100, issue.confidence_score + 5);
    issue.updated_at = new Date().toISOString();

    // Adjust status and properties based on the verification type
    if (type === 'resolved') {
      issue.status = 'Resolved';
    } else if (issue.status === 'Reported') {
      issue.status = 'Verified';
    }

    // Add comment to conversation stream
    const commentId = 'comment-ver-' + Date.now();
    issue.comments.push({
      id: commentId,
      text: `[Verification: ${type.toUpperCase().replace('_', ' ')}] ${newVerification.comment}`,
      created_at: new Date().toISOString(),
      author: 'Community Verifier'
    });

    // Update current user stats
    const xpReward = type === 'resolved' ? 80 : 40;
    currentUserStats.xp += xpReward;
    currentUserStats.verifications_completed += 1;
    currentUserStats.community_impact_score += type === 'resolved' ? 50 : 20;

    const newLevel = Math.floor(currentUserStats.xp / 300) + 1;
    if (newLevel > currentUserStats.level) {
      currentUserStats.level = newLevel;
      if (newLevel >= 10) currentUserStats.title = 'Community Hero';
      else if (newLevel >= 5) currentUserStats.title = 'Community Helper';
    }

    // Unlock badging on verifications threshold
    if (currentUserStats.verifications_completed === 1 && !currentUserStats.badges.find(b => b.id === 'badge-4')) {
      currentUserStats.badges.push({
        id: 'badge-4',
        name: 'First Watch',
        description: 'Completed your first community verification.',
        icon: 'Shield',
        unlocked_at: new Date().toISOString()
      });
    }

    // Sync leaderboard
    const userIndex = leaderboard.findIndex(l => l.name.includes('(You)'));
    if (userIndex !== -1) {
      leaderboard[userIndex].level = currentUserStats.level;
      leaderboard[userIndex].xp = currentUserStats.xp;
      leaderboard[userIndex].community_impact_score = currentUserStats.community_impact_score;
      leaderboard.sort((a, b) => b.xp - a.xp);
    }

    recomputePredictiveInsights();

    res.json({
      status: 'success',
      data: issue,
      xp_earned: xpReward,
      community_impact_added: type === 'resolved' ? 50 : 20
    });
  } catch (error: any) {
    console.error('Error verifying issue:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
});

// Helper function to recompute predictive hotspots
function recomputePredictiveInsights() {
  const categories = Array.from(new Set(activeIssues.map(i => i.issue_type)));
  const newInsights: PredictiveInsight[] = [];

  categories.forEach((cat, index) => {
    const similarIssues = activeIssues.filter(i => i.issue_type === cat && i.status !== 'Resolved');
    const totalReports = similarIssues.reduce((sum, i) => sum + i.reports_count, 0);

    if (totalReports >= 10) {
      // Critical Hotspot
      newInsights.push({
        id: `pred-${index}`,
        hotspot_type: 'critical',
        issue_type: cat,
        confidence_level: Math.min(99, 85 + totalReports),
        reason: `Critical hotspot: ${totalReports} reports/verifications logged for ${cat} in this area recently. Immediate utility overhaul suggested.`,
        suggested_preventive_action: `Deploy public works taskforce for deep preventative maintenance and localized infrastructure reconstruction.`,
        reports_count: totalReports,
        latitude: similarIssues[0]?.latitude || REFERENCE_LAT,
        longitude: similarIssues[0]?.longitude || REFERENCE_LNG
      });
    } else if (totalReports >= 5) {
      // Recurring Issue
      newInsights.push({
        id: `pred-${index}`,
        hotspot_type: 'recurring',
        issue_type: cat,
        confidence_level: Math.min(95, 75 + totalReports * 2),
        reason: `Recurring issue: ${totalReports} reports logged nearby for ${cat}. Indicates seasonal or environmental systemic wear.`,
        suggested_preventive_action: `Conduct a targeted civic survey, place warnings, or increase inspection frequency of public fixtures.`,
        reports_count: totalReports,
        latitude: similarIssues[0]?.latitude || REFERENCE_LAT,
        longitude: similarIssues[0]?.longitude || REFERENCE_LNG
      });
    } else if (totalReports >= 3) {
      // Emerging Hotspot
      newInsights.push({
        id: `pred-${index}`,
        hotspot_type: 'emerging',
        issue_type: cat,
        confidence_level: Math.min(88, 65 + totalReports * 3),
        reason: `Emerging hotspot: ${totalReports} similar reports filed for ${cat} in this vicinity in the last 14 days.`,
        suggested_preventive_action: `Incorporate early patch scheduling in the departmental queue to avoid severe expansion.`,
        reports_count: totalReports,
        latitude: similarIssues[0]?.latitude || REFERENCE_LAT,
        longitude: similarIssues[0]?.longitude || REFERENCE_LNG
      });
    }
  });

  if (newInsights.length > 0) {
    predictiveInsights = newInsights;
  }
}

// ----------------------------------------------------
// VITE OR STATIC FILE SERVING MIDDLEWARE
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
