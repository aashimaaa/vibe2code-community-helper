import React from 'react';
import { LeaderboardEntry } from '../types';
import { Award, Trophy, Users, Shield, ArrowUpRight } from 'lucide-react';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
}

export default function Leaderboard({ entries }: LeaderboardProps) {
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl animate-fade-in" id="leaderboard-section">
      
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-black text-white flex items-center gap-2 font-sans uppercase">
            <Trophy className="text-yellow-400" size={20} />
            Hyperlocal Leaderboard
          </h3>
          <p className="text-xs text-neutral-400 mt-0.5">Top performing Civic Hunters guarding the streets of San Francisco.</p>
        </div>
        <div className="bg-neutral-950 px-3 py-1.5 rounded-lg border border-neutral-850 flex items-center gap-1.5 text-xs">
          <Users size={14} className="text-cyan-400" />
          <span className="text-neutral-300 font-bold font-mono">Active Hunt Season 2026</span>
        </div>
      </div>

      {/* RATING ROWS */}
      <div className="overflow-hidden rounded-xl border border-neutral-800">
        <table className="w-full text-left text-xs text-neutral-300">
          <thead className="bg-neutral-950 border-b border-neutral-800 font-mono text-[10px] uppercase text-neutral-400 tracking-wider">
            <tr>
              <th className="p-4 text-center w-16">Rank</th>
              <th className="p-4">Civic Hero</th>
              <th className="p-4 text-center">Level</th>
              <th className="p-4 text-center">Reports</th>
              <th className="p-4 text-center">Impact Score</th>
              <th className="p-4 text-right pr-6">Total XP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800/40">
            {entries.map((entry, idx) => {
              const isCurrentUser = entry.name.includes('(You)');
              const rank = idx + 1;

              return (
                <tr
                  key={entry.id}
                  className={`transition-colors ${
                    isCurrentUser 
                      ? 'bg-emerald-500/10 border-y border-emerald-500/20 hover:bg-emerald-500/15' 
                      : 'hover:bg-neutral-850/30'
                  }`}
                >
                  {/* Rank Cell with Trophy Icons for top 3 */}
                  <td className="p-4 text-center font-mono font-bold">
                    <div className="flex items-center justify-center">
                      {rank === 1 ? (
                        <div className="bg-yellow-500 text-neutral-950 rounded-full p-1.5 shadow-lg flex items-center justify-center">
                          <Trophy size={14} strokeWidth={3} />
                        </div>
                      ) : rank === 2 ? (
                        <div className="bg-slate-300 text-neutral-950 rounded-full p-1.5 shadow flex items-center justify-center">
                          <Trophy size={14} strokeWidth={3} />
                        </div>
                      ) : rank === 3 ? (
                        <div className="bg-amber-700 text-neutral-950 rounded-full p-1.5 shadow flex items-center justify-center">
                          <Trophy size={14} strokeWidth={3} />
                        </div>
                      ) : (
                        <span className="text-neutral-400 font-extrabold">{rank}</span>
                      )}
                    </div>
                  </td>

                  {/* Name Cell */}
                  <td className="p-4">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black font-mono text-xs uppercase shadow border ${
                        isCurrentUser
                          ? 'bg-emerald-500 text-neutral-950 border-emerald-400'
                          : rank === 1 ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' :
                            rank === 2 ? 'bg-slate-400/20 text-slate-300 border-slate-400/30' :
                            'bg-neutral-800 text-neutral-300 border-neutral-700'
                      }`}>
                        {entry.name.substring(0, 2)}
                      </div>
                      <div>
                        <span className={`font-extrabold flex items-center gap-1.5 ${isCurrentUser ? 'text-emerald-400' : 'text-white'}`}>
                          {entry.name}
                          {isCurrentUser && (
                            <span className="text-[8px] uppercase tracking-wider bg-emerald-500 text-neutral-950 px-1 py-0.5 rounded font-bold font-mono">
                              Active
                            </span>
                          )}
                        </span>
                        <span className="text-[10px] text-neutral-400 block font-sans">
                          {rank === 1 ? '🥇 Sovereign Protector' : rank === 2 ? '🥈 Arch Ranger' : rank === 3 ? '🥉 Knight Commander' : 'Civic Soldier'}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Level Cell */}
                  <td className="p-4 text-center font-bold font-mono text-neutral-200">
                    Lvl {entry.level}
                  </td>

                  {/* Reports Cell */}
                  <td className="p-4 text-center font-bold font-mono text-neutral-300">
                    {entry.reports_submitted}
                  </td>

                  {/* Impact Score Cell */}
                  <td className="p-4 text-center font-mono font-bold text-emerald-400">
                    +{entry.community_impact_score}
                  </td>

                  {/* Total XP Cell */}
                  <td className="p-4 text-right pr-6 font-mono font-black text-white text-sm">
                    {entry.xp} <span className="text-[10px] text-yellow-500 font-bold">XP</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* BOTTOM STANDINGS LEGEND / PROGRESS CARD */}
      <div className="bg-neutral-950/60 rounded-xl p-4 mt-4 border border-neutral-850 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 rounded-xl">
            <Award size={20} />
          </div>
          <div>
            <h4 className="font-extrabold text-white">Season Milestones</h4>
            <p className="text-[11px] text-neutral-400 mt-0.5 leading-normal">Unlock titles like &quot;Guardian&quot; (Lvl 25) or &quot;Civic Legend&quot; (Lvl 50) for permanent leaderboard flares.</p>
          </div>
        </div>
        <a href="#report-section-top" className="py-2 px-3.5 bg-neutral-900 border border-neutral-800 text-xs text-white font-bold rounded-lg hover:border-neutral-700 transition-colors flex items-center gap-1 font-mono">
          Submit Report <ArrowUpRight size={14} />
        </a>
      </div>

    </div>
  );
}
