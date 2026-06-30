import React, { useState, useEffect } from 'react';
import { 
  Shield, Map, Swords, Trophy, Activity, RefreshCw, AlertCircle, 
  Sparkles, Award, Zap, Building, HelpCircle, AlertTriangle 
} from 'lucide-react';

import { CivicIssue, UserStats, LeaderboardEntry, PredictiveInsight } from './types';
import MapRadarView from './components/MapRadarView';
import ReportForm from './components/ReportForm';
import Dashboards from './components/Dashboards';
import Leaderboard from './components/Leaderboard';
import HeroAnimation from './components/HeroAnimation';

export default function App() {
  // Navigation & View States
  const [activeView, setActiveView] = useState<'dashboard' | 'report' | 'leaderboard'>('dashboard');
  const [activeDashboardTab, setActiveDashboardTab] = useState<'citizen' | 'community' | 'authority'>('citizen');

  // Server Data States
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [insights, setInsights] = useState<PredictiveInsight[]>([]);

  // Action/Processing States
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    status: 'created' | 'merged' | 'rejected' | 'error';
    message: string;
    data?: CivicIssue;
    xp_earned?: number;
    community_impact_added?: number;
  } | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Hero Mode Battle State
  const [heroBattlePayload, setHeroBattlePayload] = useState<{
    issueType: string;
    imageUrl: string;
    xpEarned: number;
    department: string;
    impactScore: number;
  } | null>(null);

  // Current Geolocation for user dot on Map
  const [userLat, setUserLat] = useState(37.7749);
  const [userLng, setUserLng] = useState(-122.4194);

  // Fetch all state from full-stack backend
  const fetchAllData = async () => {
    try {
      const [issuesRes, statsRes, leaderRes, insightsRes] = await Promise.all([
        fetch('/api/issues').then(r => r.json()),
        fetch('/api/user-stats').then(r => r.json()),
        fetch('/api/leaderboard').then(r => r.json()),
        fetch('/api/predictive-insights').then(r => r.json())
      ]);

      if (issuesRes.status === 'success') setIssues(issuesRes.data);
      if (statsRes.status === 'success') setUserStats(statsRes.data);
      if (leaderRes.status === 'success') setLeaderboardEntries(leaderRes.data);
      if (insightsRes.status === 'success') setInsights(insightsRes.data);
    } catch (err) {
      console.error('Failed to sync state from Express server:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Sync on mount
  useEffect(() => {
    fetchAllData();

    // Grab user position for the visualizer center
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLat(pos.coords.latitude);
          setUserLng(pos.coords.longitude);
        },
        null,
        { enableHighAccuracy: false, timeout: 3000, maximumAge: 10000 }
      );
    }
  }, []);

  // Submit civic report handler
  const handleSubmitReport = async (payload: {
    image: string;
    mimeType: string;
    latitude: number;
    longitude: number;
    gpsAccuracy: number;
    reportMode: 'quick' | 'hero';
    categoryFallback: string;
  }) => {
    setIsSubmittingReport(true);
    setSubmitResult(null);

    try {
      const response = await fetch('/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const res = await response.json();

      if (res.status === 'created' || res.status === 'merged') {
        const resultPayload = {
          status: res.status as 'created' | 'merged',
          message: res.message,
          data: res.data,
          xp_earned: res.xp_earned,
          community_impact_added: res.community_impact_added
        };

        if (payload.reportMode === 'hero') {
          // Trigger the gorgeous 3s Hero Animation sequence instead of immediate report result
          setHeroBattlePayload({
            issueType: res.data.issue_type,
            imageUrl: payload.image,
            xpEarned: res.xp_earned,
            department: res.data.recommended_department,
            impactScore: res.community_impact_added
          });
        } else {
          // Direct Quick Report outcome
          setSubmitResult(resultPayload);
          // Sync server-side values
          fetchAllData();
        }
      } else if (res.status === 'rejected') {
        setSubmitResult({
          status: 'rejected',
          message: res.message
        });
      } else {
        setSubmitResult({
          status: 'error',
          message: res.message || 'Verification pipeline encountered a network disruption.'
        });
      }
    } catch (error: any) {
      setSubmitResult({
        status: 'error',
        message: error.message || 'An unexpected server timeout occurred.'
      });
    } finally {
      setIsSubmittingReport(false);
    }
  };

  // Complete community verification handler
  const handleVerifyIssue = async (
    issueId: string,
    type: 'still_exists' | 'resolved' | 'comment',
    comment: string
  ) => {
    setIsVerifying(true);
    try {
      const response = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issue_id: issueId, type, comment })
      });
      const res = await response.json();
      if (res.status === 'success') {
        // Sync modified lists
        await fetchAllData();
      }
    } catch (err) {
      console.error('Verification failed:', err);
    } finally {
      setIsVerifying(false);
    }
  };

  // Callback to finish Hero Battle Animation
  const handleHeroBattleComplete = () => {
    setHeroBattlePayload(null);
    setSubmitResult(null);
    fetchAllData();
    // Direct back to active map view to see marker instantly
    setActiveView('dashboard');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-neutral-200 flex flex-col font-sans select-none pb-12">
      
      {/* HERO MODE FULLSCREEN BATTLE OVERLAY */}
      {heroBattlePayload && (
        <HeroAnimation
          issueType={heroBattlePayload.issueType}
          imageUrl={heroBattlePayload.imageUrl}
          xpEarned={heroBattlePayload.xpEarned}
          department={heroBattlePayload.department}
          impactScore={heroBattlePayload.impactScore}
          onComplete={handleHeroBattleComplete}
        />
      )}

      {/* TOP HEADER STATUS ROW */}
      <header className="sticky top-0 z-40 bg-neutral-900/90 backdrop-blur-md border-b border-neutral-800 shadow-lg px-4 lg:px-8 py-3 flex flex-col sm:flex-row justify-between items-center gap-3">
        
        {/* Brand / Logo */}
        <div className="flex items-center gap-2.5">
          <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl p-2 text-neutral-950 flex items-center justify-center shadow-md">
            <Swords size={20} className="animate-pulse" />
          </div>
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-emerald-400 font-mono block">CIVIC TECH AMULET</span>
            <h1 className="text-base font-black text-white tracking-tight uppercase leading-none mt-0.5 font-sans">
              Community Hero<span className="text-neutral-500 font-mono text-xs font-normal ml-1">v1.1</span>
            </h1>
          </div>
        </div>

        {/* Global Level / XP Progress Widget */}
        {userStats ? (
          <div className="bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-1.5 flex items-center gap-3 shadow-inner">
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-yellow-500 to-amber-500 p-[1px]">
                <div className="w-full h-full rounded-full bg-neutral-900 flex items-center justify-center font-extrabold text-xs text-yellow-400 font-mono">
                  {userStats.level}
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-neutral-950 text-[7px] font-black uppercase tracking-wider px-1 rounded-full border border-neutral-950">
                You
              </span>
            </div>
            <div className="text-left">
              <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider block font-mono">{userStats.title}</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-black text-white font-mono">{userStats.xp} <span className="text-yellow-400 text-[10px]">XP</span></span>
                <span className="text-[10px] text-neutral-500 font-mono">({300 - (userStats.xp % 300)} to next level)</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-10 w-44 bg-neutral-950 border border-neutral-800 rounded-xl animate-pulse" />
        )}
      </header>

      {/* CORE WRAPPER */}
      <main className="max-w-7xl w-full mx-auto px-4 lg:px-8 mt-6 flex flex-col gap-6">

        {/* TOP TAB CONTROL ROW */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-800/80 pb-4">
          
          {/* Main Views */}
          <div className="flex flex-wrap gap-2 bg-neutral-900/60 p-1 border border-neutral-800 rounded-xl max-w-fit">
            <button
              onClick={() => setActiveView('dashboard')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                activeView === 'dashboard' ? 'bg-emerald-500 text-neutral-950 shadow' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Map size={14} /> Radar Visualizer & Dashboards
            </button>
            <button
              onClick={() => {
                setActiveView('report');
                setSubmitResult(null);
              }}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                activeView === 'report' ? 'bg-emerald-500 text-neutral-950 shadow' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Swords size={14} /> Report Anomaly
            </button>
            <button
              onClick={() => setActiveView('leaderboard')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                activeView === 'leaderboard' ? 'bg-emerald-500 text-neutral-950 shadow' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Trophy size={14} /> Leaderboard
            </button>
          </div>

          {/* Sub-Dashboard tab toggler (only visible when visualizer is active) */}
          {activeView === 'dashboard' && (
            <div className="flex bg-neutral-950 p-1 rounded-lg border border-neutral-800">
              <button
                onClick={() => setActiveDashboardTab('citizen')}
                className={`flex items-center gap-1 px-3 py-1.5 text-[10px] font-mono uppercase font-black rounded transition-all cursor-pointer ${
                  activeDashboardTab === 'citizen' ? 'bg-neutral-800 text-white' : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                <Award size={12} /> Citizen
              </button>
              <button
                onClick={() => setActiveDashboardTab('community')}
                className={`flex items-center gap-1 px-3 py-1.5 text-[10px] font-mono uppercase font-black rounded transition-all cursor-pointer ${
                  activeDashboardTab === 'community' ? 'bg-neutral-800 text-white' : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                <Activity size={12} /> Community
              </button>
              <button
                onClick={() => setActiveDashboardTab('authority')}
                className={`flex items-center gap-1 px-3 py-1.5 text-[10px] font-mono uppercase font-black rounded transition-all cursor-pointer ${
                  activeDashboardTab === 'authority' ? 'bg-neutral-800 text-white' : 'text-neutral-500 hover:text-neutral-300'
                }`}
              >
                <Building size={12} /> Authority
              </button>
            </div>
          )}

        </div>

        {/* LOADING INDICATOR */}
        {isLoading ? (
          <div className="min-h-[450px] flex flex-col items-center justify-center text-center">
            <RefreshCw className="animate-spin text-emerald-400 h-10 w-10 mb-4" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Synchronizing Civic Databases...</h3>
            <p className="text-xs text-neutral-500 mt-1">Booting hyperlocal coordinates and Gemini AI configurations.</p>
          </div>
        ) : (
          <div className="w-full">
            
            {/* VIEW 1: MAP + DASHBOARDS */}
            {activeView === 'dashboard' && (
              <div className="space-y-6">
                
                {/* Visualizer Map / Radar Panel */}
                <MapRadarView
                  issues={issues}
                  userLat={userLat}
                  userLng={userLng}
                  onVerifyIssue={handleVerifyIssue}
                  isVerifying={isVerifying}
                />

                {/* Switchable Bento Dashboards */}
                {userStats && (
                  <div className="border-t border-neutral-800/60 pt-6">
                    <Dashboards
                      userStats={userStats}
                      issues={issues}
                      insights={insights}
                      activeTab={activeDashboardTab}
                    />
                  </div>
                )}
                
              </div>
            )}

            {/* VIEW 2: REPORT ANOMALY FORM */}
            {activeView === 'report' && (
              <div className="max-w-2xl mx-auto">
                <ReportForm
                  onSubmitReport={handleSubmitReport}
                  isSubmitting={isSubmittingReport}
                  submitResult={submitResult}
                  onClearResult={() => setSubmitResult(null)}
                />
              </div>
            )}

            {/* VIEW 3: LEADERBOARD STANDINGS */}
            {activeView === 'leaderboard' && (
              <div className="max-w-4xl mx-auto">
                <Leaderboard entries={leaderboardEntries} />
              </div>
            )}

          </div>
        )}

      </main>

    </div>
  );
}
