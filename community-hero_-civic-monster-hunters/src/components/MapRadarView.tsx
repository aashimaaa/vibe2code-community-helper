import React, { useState, useEffect } from 'react';
import { Map, Radar, Shield, CheckCircle, AlertCircle, Clock, Send, MessageSquare, AlertTriangle, HelpCircle, RefreshCw, MapPin } from 'lucide-react';
import { CivicIssue, CivicVerification } from '../types';
import { REFERENCE_LAT, REFERENCE_LNG } from '../data';

interface MapRadarViewProps {
  issues: CivicIssue[];
  userLat: number;
  userLng: number;
  onVerifyIssue: (issueId: string, type: 'still_exists' | 'resolved' | 'comment', comment: string) => void;
  isVerifying: boolean;
}

export default function MapRadarView({
  issues,
  userLat,
  userLng,
  onVerifyIssue,
  isVerifying
}: MapRadarViewProps) {
  const [mapMode, setMapMode] = useState<'map' | 'radar'>('map');
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [verificationType, setVerificationType] = useState<'still_exists' | 'resolved' | 'comment'>('still_exists');
  const [commentText, setCommentText] = useState('');
  const [showVerifyPanel, setShowVerifyPanel] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Dynamic Map Center States
  const [mapCenterLat, setMapCenterLat] = useState(userLat);
  const [mapCenterLng, setMapCenterLng] = useState(userLng);

  // Sync center when user coordinates are updated initially
  useEffect(() => {
    setMapCenterLat(userLat);
    setMapCenterLng(userLng);
  }, [userLat, userLng]);

  // Automatically center on an issue when it is selected
  useEffect(() => {
    if (selectedIssue) {
      setMapCenterLat(selectedIssue.latitude);
      setMapCenterLng(selectedIssue.longitude);
    }
  }, [selectedIssue?.id]);

  // Auto select first issue if available to populate the details pane
  useEffect(() => {
    if (issues.length > 0 && !selectedIssue) {
      setSelectedIssue(issues[0]);
    } else if (selectedIssue) {
      // Keep selected issue details updated if issues array updates
      const updated = issues.find(i => i.id === selectedIssue.id);
      if (updated) {
        setSelectedIssue(updated);
      }
    }
  }, [issues, selectedIssue]);

  // Handle verification submit
  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIssue) return;
    
    onVerifyIssue(selectedIssue.id, verificationType, commentText);
    setCommentText('');
    setShowVerifyPanel(false);
    
    setSuccessMsg('Verification processed! Community impact updated.');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Convert GPS coordinates to local grid percentage relative to the dynamic map center
  // We'll scale it so issues within ~0.004 degrees are nicely visible in the 100% box
  const getCoordinatesPercent = (lat: number, lng: number) => {
    const latDiff = lat - mapCenterLat;
    const lngDiff = lng - mapCenterLng;

    // Scale factors: 0.003 degrees diff is approx 330 meters, maps to 40% of the box size
    const x = 50 + (lngDiff / 0.004) * 40;
    const y = 50 - (latDiff / 0.004) * 40; // invert y for latitude

    // Keep within bounds
    return {
      x: Math.max(5, Math.min(95, x)),
      y: Math.max(5, Math.min(95, y))
    };
  };

  const getStatusColor = (status: CivicIssue['status']) => {
    switch (status) {
      case 'Reported': return { bg: 'bg-red-500', border: 'border-red-600', text: 'text-red-400', hex: '#ef4444' };
      case 'Verified': return { bg: 'bg-orange-500', border: 'border-orange-600', text: 'text-orange-400', hex: '#f97316' };
      case 'In Progress': return { bg: 'bg-blue-500', border: 'border-blue-600', text: 'text-blue-400', hex: '#3b82f6' };
      case 'Resolved': return { bg: 'bg-green-500', border: 'border-green-600', text: 'text-green-400', hex: '#22c55e' };
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="map-radar-section">
      {/* MAP AND RADAR CONTAINER (8 cols) */}
      <div className="lg:col-span-7 bg-neutral-900 border border-neutral-800 rounded-2xl p-5 flex flex-col shadow-xl relative overflow-hidden">
        
        {/* HEADER CONTROLS */}
        <div className="flex justify-between items-center mb-4 z-10">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2 font-sans">
              {mapMode === 'map' ? <Map className="text-emerald-400 h-5 w-5" /> : <Radar className="text-cyan-400 h-5 w-5 animate-pulse" />}
              {mapMode === 'map' ? 'Hyperlocal Civic Map' : 'Community Threat Radar'}
            </h3>
            <p className="text-xs text-neutral-400">
              {mapMode === 'map' ? 'GPS coordinates pinned automatically' : 'Cyber-radar sweeping active civic anomalies'}
            </p>
          </div>
          <div className="flex bg-neutral-800 rounded-lg p-1 border border-neutral-700 items-center">
            <button
              onClick={() => setMapMode('map')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                mapMode === 'map' ? 'bg-emerald-500 text-white shadow' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Map size={14} /> Map
            </button>
            <button
              onClick={() => setMapMode('radar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                mapMode === 'radar' ? 'bg-cyan-500 text-white shadow' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Radar size={14} /> Radar
            </button>
            <div className="w-[1px] h-4 bg-neutral-700 mx-1.5" />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMapCenterLat(userLat);
                setMapCenterLng(userLng);
              }}
              className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono uppercase font-black rounded transition-all text-blue-400 hover:text-blue-300 hover:bg-neutral-900/60 cursor-pointer animate-pulse"
              title="Center Map on Your GPS Location"
            >
              <MapPin size={12} /> [Me]
            </button>
          </div>
        </div>

        {/* VISUALIZER BODY */}
        <div className="relative w-full aspect-square bg-black border border-neutral-800 rounded-xl overflow-hidden shadow-inner flex items-center justify-center">
          
          {/* RADAR GRIDS */}
          {mapMode === 'radar' ? (
            <>
              {/* Radar Sweeping Line */}
              <div className="absolute inset-0 origin-center bg-transparent pointer-events-none z-10 animate-[spin_4s_linear_infinite]"
                   style={{ backgroundImage: 'conic-gradient(from 0deg, rgba(6, 182, 212, 0.15) 0deg, rgba(6, 182, 212, 0) 120deg)' }} />
              {/* Concentric Circles */}
              <div className="absolute w-[80%] h-[80%] border border-cyan-950/40 rounded-full flex items-center justify-center pointer-events-none">
                <div className="w-[75%] h-[75%] border border-cyan-900/30 rounded-full flex items-center justify-center">
                  <div className="w-[66%] h-[66%] border border-cyan-900/20 rounded-full flex items-center justify-center">
                    <div className="w-[50%] h-[50%] border border-cyan-900/10 rounded-full" />
                  </div>
                </div>
              </div>
              {/* Radar Crosshairs */}
              <div className="absolute h-full w-[1px] bg-cyan-950/35 pointer-events-none" />
              <div className="absolute w-full h-[1px] bg-cyan-950/35 pointer-events-none" />
              <div className="absolute top-2 left-2 text-[10px] font-mono text-cyan-500/60 uppercase tracking-widest animate-pulse">
                SYS_RADAR_ACTIVE // SF_NORTH
              </div>
            </>
          ) : (
            <>
              {/* Map View background pattern Grid */}
              <div className="absolute inset-0 bg-neutral-950 pointer-events-none" 
                   style={{ backgroundImage: 'radial-gradient(#1e293b 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
              
              {/* Simulated Map Streets/Park vectors */}
              <svg className="absolute inset-0 w-full h-full text-neutral-800/40 opacity-70 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                {/* Simulated Roads */}
                <line x1="10" y1="0" x2="10" y2="100" stroke="currentColor" strokeWidth="1.5" />
                <line x1="50" y1="0" x2="50" y2="100" stroke="currentColor" strokeWidth="2.5" />
                <line x1="90" y1="0" x2="90" y2="100" stroke="currentColor" strokeWidth="1.5" />
                <line x1="0" y1="30" x2="100" y2="30" stroke="currentColor" strokeWidth="2" />
                <line x1="0" y1="70" x2="100" y2="70" stroke="currentColor" strokeWidth="1.5" />
                {/* Simulated Park boundary */}
                <rect x="15" y="40" width="30" height="25" fill="#065f46" fillOpacity="0.08" rx="2" stroke="#065f46" strokeWidth="0.5" strokeOpacity="0.2" />
                {/* Market Square */}
                <rect x="55" y="75" width="25" height="15" fill="#b45309" fillOpacity="0.08" rx="2" stroke="#b45309" strokeWidth="0.5" strokeOpacity="0.2" />
              </svg>
              <div className="absolute top-2 left-2 text-[10px] font-mono text-emerald-500/60 uppercase tracking-widest">
                SYS_MAP_TILES // SF_DOWNTOWN
              </div>
            </>
          )}

          {/* LEGEND overlay */}
          <div className="absolute bottom-2 left-2 bg-neutral-900/95 border border-neutral-800 rounded px-2 py-1.5 text-[10px] font-mono flex flex-col gap-1 z-10 shadow-lg">
            <span className="text-neutral-400 font-bold mb-0.5">LEGEND</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 block"></span>
              <span className="text-neutral-300">Reported</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 block"></span>
              <span className="text-neutral-300">Verified</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 block"></span>
              <span className="text-neutral-300">In Progress</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 block"></span>
              <span className="text-neutral-300">Resolved</span>
            </div>
          </div>

          {/* User Location Marker (flashing blue dot) */}
          {(() => {
            const userPos = getCoordinatesPercent(userLat, userLng);
            return (
              <div
                className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20 group"
                style={{ left: `${userPos.x}%`, top: `${userPos.y}%` }}
              >
                <div className="relative flex items-center justify-center">
                  <span className="animate-ping absolute inline-flex h-6 w-6 rounded-full bg-blue-400 opacity-60"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-blue-500 border-2 border-white shadow-lg"></span>
                </div>
                {/* User tool-tip */}
                <div className="absolute left-1/2 -translate-x-1/2 -bottom-6 bg-blue-600 text-[9px] font-bold text-white px-1.5 py-0.5 rounded whitespace-nowrap shadow opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  Your Location
                </div>
              </div>
            );
          })()}

          {/* Issues Markers */}
          {issues.map(issue => {
            const pos = getCoordinatesPercent(issue.latitude, issue.longitude);
            const statusStyle = getStatusColor(issue.status);
            const isSelected = selectedIssue && selectedIssue.id === issue.id;

            return (
              <button
                key={issue.id}
                onClick={() => setSelectedIssue(issue)}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 z-10 transition-all cursor-pointer ${
                  isSelected ? 'scale-125 z-30' : 'hover:scale-110 hover:z-20'
                }`}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              >
                <div className="relative">
                  {/* Ripple Ring */}
                  <span className={`absolute -inset-2 rounded-full opacity-35 ${isSelected ? 'animate-ping' : ''}`}
                        style={{ backgroundColor: statusStyle.hex }} />
                  {/* Pin Dot */}
                  <div className={`w-6 h-6 rounded-full ${statusStyle.bg} border-2 ${isSelected ? 'border-white scale-110 shadow-lg' : 'border-neutral-900'} flex items-center justify-center text-[10px] font-bold text-white font-mono`}>
                    {issue.reports_count}
                  </div>
                  {/* Floating Issue Type Name */}
                  <div className={`absolute -top-7 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider bg-neutral-900/90 border ${isSelected ? 'border-emerald-400 text-emerald-400' : 'border-neutral-700 text-neutral-300'} whitespace-nowrap shadow-md pointer-events-none`}>
                    {issue.issue_type}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* DETAIL AND ACTION PANE (5 cols) */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        
        {successMsg && (
          <div className="bg-emerald-950/80 border border-emerald-500 text-emerald-200 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 animate-bounce">
            <CheckCircle className="text-emerald-400" size={18} />
            {successMsg}
          </div>
        )}

        {/* MAIN ISSUE ANALYSIS CARD */}
        {selectedIssue ? (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl flex flex-col transition-all">
            
            {/* CARD HEADER */}
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold ${
                  selectedIssue.priority_level === 'Critical' ? 'bg-red-950 border border-red-500 text-red-400' :
                  selectedIssue.priority_level === 'High' ? 'bg-amber-950 border border-amber-500 text-amber-400' :
                  'bg-neutral-800 border border-neutral-600 text-neutral-300'
                }`}>
                  <AlertTriangle size={10} /> {selectedIssue.priority_level} Priority
                </span>
                <h4 className="text-lg font-extrabold text-white capitalize mt-1.5 font-sans">
                  {selectedIssue.issue_type}
                </h4>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-bold font-mono ${
                selectedIssue.status === 'Resolved' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                selectedIssue.status === 'In Progress' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                selectedIssue.status === 'Verified' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                'bg-red-500/20 text-red-400 border border-red-500/30'
              }`}>
                {selectedIssue.status}
              </span>
            </div>

            {/* ISSUE IMAGE & GEOTAG */}
            <div className="relative h-44 w-full bg-neutral-950 rounded-xl overflow-hidden mb-4 border border-neutral-800">
              <img
                src={selectedIssue.image_url}
                alt={selectedIssue.issue_type}
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-2 left-2 right-2 bg-black/75 backdrop-blur-sm border border-neutral-800 rounded px-2.5 py-1 flex justify-between text-[10px] font-mono text-neutral-300">
                <span>LAT: {selectedIssue.latitude.toFixed(4)}</span>
                <span>LNG: {selectedIssue.longitude.toFixed(4)}</span>
                <span className="text-emerald-400">Accuracy: {selectedIssue.gps_accuracy}m</span>
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="mb-4">
              <h5 className="text-[11px] uppercase tracking-wider text-neutral-400 font-bold mb-1">Issue Description</h5>
              <p className="text-xs text-neutral-300 leading-relaxed bg-neutral-950/60 p-3 rounded-lg border border-neutral-950">
                {selectedIssue.description}
              </p>
            </div>

            {/* AGENT METADATA & METRICS */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-neutral-950/40 border border-neutral-800 p-2.5 rounded-lg text-center">
                <span className="text-[9px] uppercase tracking-wider text-neutral-400 font-bold block">Assigned Dept</span>
                <span className="text-xs text-white font-medium block truncate mt-0.5">{selectedIssue.recommended_department}</span>
              </div>
              <div className="bg-neutral-950/40 border border-neutral-800 p-2.5 rounded-lg text-center">
                <span className="text-[9px] uppercase tracking-wider text-neutral-400 font-bold block">Resolution Estimate</span>
                <span className="text-xs text-emerald-400 font-bold block mt-0.5">{selectedIssue.estimated_resolution_timeline}</span>
              </div>
            </div>

            {/* COMMUNITY STATS */}
            <div className="flex justify-between items-center bg-neutral-950/50 p-3 rounded-lg border border-neutral-800 text-xs mb-4">
              <div className="text-center">
                <span className="text-neutral-400 text-[10px] block font-bold">REPORTS</span>
                <span className="text-white font-extrabold text-sm font-mono">{selectedIssue.reports_count}</span>
              </div>
              <div className="h-6 w-[1px] bg-neutral-800" />
              <div className="text-center">
                <span className="text-neutral-400 text-[10px] block font-bold">VERIFICATIONS</span>
                <span className="text-white font-extrabold text-sm font-mono">{selectedIssue.verification_count}</span>
              </div>
              <div className="h-6 w-[1px] bg-neutral-800" />
              <div className="text-center">
                <span className="text-neutral-400 text-[10px] block font-bold">CONFIDENCE</span>
                <span className="text-emerald-400 font-extrabold text-sm font-mono">{selectedIssue.confidence_score}%</span>
              </div>
            </div>

            {/* GEMINI AI PLAN ACCORDION */}
            <div className="bg-neutral-950 border border-emerald-950/40 rounded-xl p-4 mb-4">
              <div className="flex items-center gap-1.5 mb-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <h6 className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-widest font-mono">
                  Gemini Civic Resolution Plan
                </h6>
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed font-sans mb-3">
                {selectedIssue.recommended_resolution}
              </p>
              
              <div className="border-t border-neutral-900 pt-2 flex flex-col gap-1.5 text-[10px] font-mono">
                <div className="flex justify-between">
                  <span className="text-neutral-400">Escalation Threshold:</span>
                  <span className="text-neutral-300 text-right">{selectedIssue.escalation_recommendation}</span>
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-neutral-400">Impact Estimate:</span>
                  <span className="text-emerald-400 text-right font-medium">{selectedIssue.community_impact_estimate}</span>
                </div>
              </div>
              <div className="mt-2.5 text-right">
                <span className="text-[8px] font-mono text-neutral-500 uppercase tracking-wider">
                  Generated by Gemini Civic Agent • Model: gemini-3.5-flash
                </span>
              </div>
            </div>

            {/* VERIFICATION AND ACTION FORM */}
            {!showVerifyPanel ? (
              <div className="flex gap-2">
                <button
                  onClick={() => setShowVerifyPanel(true)}
                  disabled={selectedIssue.status === 'Resolved'}
                  className="flex-1 py-2.5 px-4 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:hover:bg-emerald-500 text-neutral-950 font-bold rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-lg"
                >
                  <Shield size={14} /> Verify / Update Issue
                </button>
              </div>
            ) : (
              <form onSubmit={handleVerifySubmit} className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5 animate-fade-in flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">Community Verification</span>
                  <button
                    type="button"
                    onClick={() => setShowVerifyPanel(false)}
                    className="text-[10px] text-neutral-400 hover:text-white uppercase font-bold"
                  >
                    Cancel
                  </button>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setVerificationType('still_exists')}
                    className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-all ${
                      verificationType === 'still_exists' 
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500' 
                        : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                    }`}
                  >
                    Still Exists
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerificationType('resolved')}
                    className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-all ${
                      verificationType === 'resolved' 
                        ? 'bg-green-500/20 text-green-300 border-green-500' 
                        : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                    }`}
                  >
                    Mark Resolved
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerificationType('comment')}
                    className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition-all ${
                      verificationType === 'comment' 
                        ? 'bg-blue-500/20 text-blue-300 border-blue-500' 
                        : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                    }`}
                  >
                    Just Comment
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={
                      verificationType === 'still_exists' ? 'Describe evidence of issue persistence...' :
                      verificationType === 'resolved' ? 'Describe cleanup or municipal crew repair details...' :
                      'Enter your comment or update description...'
                    }
                    className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={isVerifying || !commentText.trim()}
                    className="bg-emerald-500 text-neutral-950 font-extrabold px-3.5 py-1.5 rounded-lg text-xs hover:bg-emerald-600 disabled:opacity-50"
                  >
                    {isVerifying ? <RefreshCw className="animate-spin" size={14} /> : <Send size={14} />}
                  </button>
                </div>
              </form>
            )}

            {/* CHAT/CONVERSATION STREAM */}
            {selectedIssue.comments.length > 0 && (
              <div className="mt-4 border-t border-neutral-800 pt-4">
                <h6 className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold mb-2 flex items-center gap-1">
                  <MessageSquare size={12} /> Discussion & Activity Log
                </h6>
                <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
                  {selectedIssue.comments.map(comment => (
                    <div key={comment.id} className="bg-neutral-950/60 p-2.5 rounded-lg border border-neutral-950 text-[11px]">
                      <div className="flex justify-between text-neutral-400 font-bold mb-1 text-[9px] font-mono">
                        <span>{comment.author}</span>
                        <span>{new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="text-neutral-300 font-sans leading-normal">{comment.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        ) : (
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-8 text-center text-neutral-400 shadow-xl flex flex-col items-center justify-center h-full">
            <HelpCircle size={36} className="text-neutral-600 mb-3" />
            <p className="text-sm font-semibold">No civic issue selected.</p>
            <p className="text-xs text-neutral-500 mt-1 max-w-xs">Click on any marker on the map or radar sweep to examine, verify, and resolve reported issues.</p>
          </div>
        )}
      </div>
    </div>
  );
}
