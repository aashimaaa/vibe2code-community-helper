import React from 'react';
import { UserStats, CivicIssue, PredictiveInsight } from '../types';
import { Shield, Award, Eye, Users, FileText, AlertTriangle, CheckCircle, TrendingUp, Sparkles, Building, ChevronRight, BarChart2 } from 'lucide-react';

interface DashboardsProps {
  userStats: UserStats;
  issues: CivicIssue[];
  insights: PredictiveInsight[];
  activeTab: 'citizen' | 'community' | 'authority';
}

export default function Dashboards({
  userStats,
  issues,
  insights,
  activeTab
}: DashboardsProps) {
  
  // Calculate various statistics
  const totalIssues = issues.length;
  const activeCount = issues.filter(i => i.status !== 'Resolved').length;
  const verifiedCount = issues.filter(i => i.status === 'Verified').length;
  const resolvedCount = issues.filter(i => i.status === 'Resolved').length;
  const inProgressCount = issues.filter(i => i.status === 'In Progress').length;
  const criticalCount = issues.filter(i => i.priority_level === 'Critical' && i.status !== 'Resolved').length;

  // Department workload tally
  const departmentWorkload: Record<string, number> = {};
  issues.forEach(i => {
    if (i.status !== 'Resolved') {
      const dept = i.recommended_department || 'General Public Works';
      departmentWorkload[dept] = (departmentWorkload[dept] || 0) + 1;
    }
  });

  const topDepartments = Object.entries(departmentWorkload).sort((a, b) => b[1] - a[1]);

  // Escalation Queue (Active high priority issues over 2 reports)
  const escalationQueue = issues.filter(i => i.status !== 'Resolved' && (i.priority_level === 'Critical' || i.reports_count >= 3));

  return (
    <div className="w-full">
      {/* ----------------------------------------------------
          CITIZEN DASHBOARD
          ---------------------------------------------------- */}
      {activeTab === 'citizen' && (
        <div className="space-y-6 animate-fade-in">
          {/* Top Bento Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden">
              <div className="absolute right-0 bottom-0 translate-y-2 translate-x-2 text-neutral-800 pointer-events-none opacity-20">
                <Award size={96} />
              </div>
              <div className="bg-gradient-to-br from-amber-500 to-orange-500 p-3 rounded-xl text-neutral-950">
                <Award size={24} />
              </div>
              <div>
                <span className="text-xs text-neutral-400 block font-bold uppercase tracking-wider">Level & Title</span>
                <span className="text-xl font-extrabold text-white mt-0.5 block">{userStats.title}</span>
                <span className="text-xs text-amber-400 font-mono">Level {userStats.level} Rank</span>
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden">
              <div className="absolute right-0 bottom-0 translate-y-2 translate-x-2 text-neutral-800 pointer-events-none opacity-20">
                <Sparkles size={96} />
              </div>
              <div className="bg-gradient-to-br from-yellow-500 to-amber-500 p-3 rounded-xl text-neutral-950">
                <Sparkles size={24} />
              </div>
              <div>
                <span className="text-xs text-neutral-400 block font-bold uppercase tracking-wider">Total XP</span>
                <span className="text-2xl font-black text-white mt-0.5 block font-mono">{userStats.xp} XP</span>
                <div className="w-24 bg-neutral-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div className="bg-yellow-400 h-full" style={{ width: `${(userStats.xp % 300) / 3}%` }}></div>
                </div>
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden">
              <div className="absolute right-0 bottom-0 translate-y-2 translate-x-2 text-neutral-800 pointer-events-none opacity-20">
                <FileText size={96} />
              </div>
              <div className="bg-gradient-to-br from-emerald-500 to-teal-500 p-3 rounded-xl text-neutral-950">
                <FileText size={24} />
              </div>
              <div>
                <span className="text-xs text-neutral-400 block font-bold uppercase tracking-wider">Reports Logged</span>
                <span className="text-2xl font-black text-white mt-0.5 block font-mono">{userStats.reports_submitted}</span>
                <span className="text-xs text-emerald-400 font-bold">+100% Validated</span>
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center gap-4 relative overflow-hidden">
              <div className="absolute right-0 bottom-0 translate-y-2 translate-x-2 text-neutral-800 pointer-events-none opacity-20">
                <Shield size={96} />
              </div>
              <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-3 rounded-xl text-neutral-950">
                <Shield size={24} />
              </div>
              <div>
                <span className="text-xs text-neutral-400 block font-bold uppercase tracking-wider">Verifications Done</span>
                <span className="text-2xl font-black text-white mt-0.5 block font-mono">{userStats.verifications_completed}</span>
                <span className="text-xs text-blue-400 font-mono">+{userStats.community_impact_score} Impact Pts</span>
              </div>
            </div>
          </div>

          {/* Badges and Progress Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Gamification Badges Box */}
            <div className="lg:col-span-8 bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-lg">
              <h3 className="text-base font-extrabold text-white mb-1.5 flex items-center gap-2">
                <Award className="text-yellow-400" size={18} />
                Unlocked Citizen Accolades
              </h3>
              <p className="text-xs text-neutral-400 mb-4">Complete reporting and watch validation milestones to unlock higher tier titles.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {userStats.badges.map(badge => (
                  <div key={badge.id} className="bg-neutral-950 border border-neutral-800 p-4 rounded-xl flex items-start gap-3 hover:border-neutral-700 transition-colors">
                    <div className="p-2 bg-gradient-to-br from-yellow-500/10 to-amber-500/5 border border-yellow-500/20 rounded-lg text-yellow-500 mt-0.5">
                      <Sparkles size={18} />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold text-white">{badge.name}</h4>
                      <p className="text-[10px] text-neutral-400 mt-1 leading-normal">{badge.description}</p>
                      <span className="text-[8px] font-mono text-neutral-500 mt-1.5 block">Unlocked {new Date(badge.unlocked_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
                
                {/* Locked Badges */}
                <div className="bg-neutral-950/40 border border-dashed border-neutral-800 p-4 rounded-xl flex items-start gap-3 opacity-50">
                  <div className="p-2 bg-neutral-900 border border-neutral-800 rounded-lg text-neutral-600 mt-0.5">
                    <Shield size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-neutral-400">Civic Overlord</h4>
                    <p className="text-[10px] text-neutral-500 mt-1 leading-normal">Resolve 5 high-priority issues nearby.</p>
                    <span className="text-[8px] font-mono text-yellow-500 font-bold mt-1.5 block uppercase tracking-wider">Locked</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Impact Metric Gauge */}
            <div className="lg:col-span-4 bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
              <div>
                <h3 className="text-base font-extrabold text-white mb-1">Your Community Impact</h3>
                <p className="text-xs text-neutral-400">Total protection points added by your active reporting.</p>
              </div>

              <div className="my-4 text-center">
                <span className="text-5xl font-black text-emerald-400 font-mono tracking-tight block">
                  +{userStats.community_impact_score}
                </span>
                <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider block mt-1.5">Impact Points</span>
              </div>

              <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-850 text-center">
                <span className="text-[10px] text-neutral-400 leading-normal block">
                  Estimated <strong>{(userStats.community_impact_score * 3.5).toFixed(0)}</strong> citizens helped in San Francisco through your reported and verified anomalies.
                </span>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          COMMUNITY DASHBOARD
          ---------------------------------------------------- */}
      {activeTab === 'community' && (
        <div className="space-y-6 animate-fade-in">
          {/* Top Bento Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center gap-4 relative">
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl">
                <AlertTriangle size={24} />
              </div>
              <div>
                <span className="text-xs text-neutral-400 block font-bold uppercase tracking-wider">Active Anomalies</span>
                <span className="text-2xl font-extrabold text-white block mt-0.5 font-mono">{activeCount}</span>
                <span className="text-[10px] text-red-400 font-mono">{criticalCount} Critical Priority</span>
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center gap-4 relative">
              <div className="bg-orange-500/10 border border-orange-500/20 text-orange-400 p-3 rounded-xl">
                <Eye size={24} />
              </div>
              <div>
                <span className="text-xs text-neutral-400 block font-bold uppercase tracking-wider">Verified Issues</span>
                <span className="text-2xl font-extrabold text-white block mt-0.5 font-mono">{verifiedCount}</span>
                <span className="text-[10px] text-orange-400 font-mono">Community Checked</span>
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center gap-4 relative">
              <div className="bg-blue-500/10 border border-blue-500/20 text-blue-400 p-3 rounded-xl">
                <TrendingUp size={24} />
              </div>
              <div>
                <span className="text-xs text-neutral-400 block font-bold uppercase tracking-wider">In Progress</span>
                <span className="text-2xl font-extrabold text-white block mt-0.5 font-mono">{inProgressCount}</span>
                <span className="text-[10px] text-blue-400 font-mono">Crews Dispatched</span>
              </div>
            </div>

            <div className="bg-neutral-900 border border-neutral-800 p-5 rounded-2xl flex items-center gap-4 relative">
              <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-3 rounded-xl">
                <CheckCircle size={24} />
              </div>
              <div>
                <span className="text-xs text-neutral-400 block font-bold uppercase tracking-wider">Resolved Issues</span>
                <span className="text-2xl font-extrabold text-white block mt-0.5 font-mono">{resolvedCount}</span>
                <span className="text-[10px] text-emerald-400 font-mono">Civic Healed</span>
              </div>
            </div>
          </div>

          {/* Predictive Hotspots & Hotspot Cards */}
          <div>
            <div className="mb-4">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Users className="text-emerald-400 animate-pulse" size={18} />
                Predictive Hotspot & Spatial Intelligence
              </h3>
              <p className="text-xs text-neutral-400">Gemini-driven predictive alerts based on clustering density patterns within the last 30 days.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {insights.map(insight => (
                <div key={insight.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between hover:border-neutral-700 transition-colors">
                  
                  {/* Header Tag */}
                  <div className="flex justify-between items-start mb-3">
                    <span className={`inline-flex items-center gap-1 text-[9px] uppercase tracking-wider px-2 py-0.5 rounded font-black font-mono border ${
                      insight.hotspot_type === 'critical' ? 'bg-red-950 border-red-500 text-red-400' :
                      insight.hotspot_type === 'recurring' ? 'bg-amber-950 border-amber-500 text-amber-400' :
                      'bg-blue-950 border-blue-500 text-blue-400'
                    }`}>
                      {insight.hotspot_type} Hotspot
                    </span>
                    <span className="text-xs text-neutral-400 font-mono font-bold">Conf: {insight.confidence_level}%</span>
                  </div>

                  {/* Body Text */}
                  <div className="mb-4">
                    <h4 className="text-sm font-extrabold text-white capitalize font-sans">{insight.issue_type} Zone</h4>
                    <p className="text-xs text-neutral-300 mt-1.5 leading-normal bg-neutral-950/60 p-3 rounded-xl border border-neutral-950">
                      {insight.reason}
                    </p>
                  </div>

                  {/* Recommendation Action Section */}
                  <div className="bg-neutral-950 p-3 rounded-xl border border-emerald-950/30">
                    <span className="text-[9px] text-emerald-400 uppercase tracking-widest font-black block font-mono">
                      Recommended Preventive Action:
                    </span>
                    <p className="text-[11px] text-neutral-300 mt-1 leading-normal font-sans">
                      {insight.suggested_preventive_action}
                    </p>
                  </div>

                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          AUTHORITY WORKLOAD & ESCLATION DASHBOARD
          ---------------------------------------------------- */}
      {activeTab === 'authority' && (
        <div className="space-y-6 animate-fade-in">
          {/* Top Row Workload Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Department Workloads (7 cols) */}
            <div className="lg:col-span-7 bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-lg">
              <h3 className="text-base font-extrabold text-white mb-1.5 flex items-center gap-2">
                <Building className="text-emerald-400" size={18} />
                Department Task Backlog Workload
              </h3>
              <p className="text-xs text-neutral-400 mb-4">Total active anomalies currently assigned and pending closure by agency.</p>
              
              <div className="space-y-3.5">
                {topDepartments.length > 0 ? (
                  topDepartments.map(([dept, count], idx) => {
                    const max = Math.max(...topDepartments.map(item => item[1]));
                    const pct = (count / max) * 100;
                    return (
                      <div key={idx} className="flex flex-col gap-1 text-xs">
                        <div className="flex justify-between font-medium">
                          <span className="text-neutral-200">{dept}</span>
                          <span className="font-mono font-bold text-white">{count} Active Cases</span>
                        </div>
                        <div className="w-full bg-neutral-950 h-2.5 rounded-full overflow-hidden border border-neutral-850">
                          <div className={`h-full rounded-full bg-gradient-to-r ${
                            idx === 0 ? 'from-red-500 to-orange-500' :
                            idx === 1 ? 'from-orange-500 to-amber-500' :
                            'from-blue-500 to-cyan-500'
                          }`} style={{ width: `${pct}%` }}></div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-neutral-400 py-6 text-center">No active departments assigned. City is 100% operational!</p>
                )}
              </div>
            </div>

            {/* General Resolution Trend Metrics (5 cols) */}
            <div className="lg:col-span-5 bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
              <div>
                <h3 className="text-base font-extrabold text-white mb-1 flex items-center gap-2">
                  <BarChart2 className="text-cyan-400" size={18} />
                  Operational Health Metrics
                </h3>
                <p className="text-xs text-neutral-400">Key metrics for agency performance assessment.</p>
              </div>

              <div className="grid grid-cols-2 gap-4 my-4">
                <div className="bg-neutral-950 border border-neutral-850 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-neutral-400 font-bold block uppercase tracking-wider">Average Resolve Time</span>
                  <span className="text-xl font-black text-emerald-400 mt-1 block font-mono">2.4 Days</span>
                </div>
                <div className="bg-neutral-950 border border-neutral-850 p-3 rounded-xl text-center">
                  <span className="text-[10px] text-neutral-400 font-bold block uppercase tracking-wider">First-Time Resolution</span>
                  <span className="text-xl font-black text-white mt-1 block font-mono">84.5%</span>
                </div>
              </div>

              <div className="border-t border-neutral-800/60 pt-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-neutral-400">Total processed submissions:</span>
                  <span className="text-white font-bold font-mono">{totalIssues}</span>
                </div>
                <div className="flex justify-between items-center text-xs mt-1.5">
                  <span className="text-neutral-400">Verification verification rate:</span>
                  <span className="text-emerald-400 font-bold font-mono">92%</span>
                </div>
              </div>
            </div>

          </div>

          {/* Escalation Queue Table */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-lg">
            <h3 className="text-base font-extrabold text-white mb-1 flex items-center gap-2">
              <AlertTriangle className="text-red-400" size={18} />
              Authority Priority Escalation Queue
            </h3>
            <p className="text-xs text-neutral-400 mb-4">Issues flagged as critical priority or having duplicate reports requiring emergency dispatch attention.</p>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-neutral-300">
                <thead className="bg-neutral-950 border border-neutral-800 font-bold text-neutral-400 uppercase tracking-wider font-mono text-[10px]">
                  <tr>
                    <th className="p-3">Issue ID</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Urgency</th>
                    <th className="p-3">Reports Count</th>
                    <th className="p-3">Assigned Department</th>
                    <th className="p-3">Escalation Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/50">
                  {escalationQueue.length > 0 ? (
                    escalationQueue.map(item => (
                      <tr key={item.id} className="hover:bg-neutral-850/40">
                        <td className="p-3 font-mono font-bold text-white">#{item.id.substring(6, 12) || item.id}</td>
                        <td className="p-3 font-bold capitalize">{item.issue_type}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded font-mono font-bold text-[9px] uppercase border ${
                            item.priority_level === 'Critical' ? 'bg-red-950 border-red-500 text-red-400' : 'bg-amber-950 border-amber-500 text-amber-400'
                          }`}>
                            {item.priority_level}
                          </span>
                        </td>
                        <td className="p-3 font-bold font-mono">{item.reports_count} Submissions</td>
                        <td className="p-3 text-neutral-400">{item.recommended_department}</td>
                        <td className="p-3 text-red-400 font-bold font-mono flex items-center gap-1.5 uppercase">
                          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                          Immediate Dispatch
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-4 text-center text-neutral-500 font-bold font-mono">No critical escalation pending. All systems green!</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
