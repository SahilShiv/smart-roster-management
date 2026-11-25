'use client';

import React from 'react';
import { useRoster } from '@/context/RosterContext';
import {
  X,
  AlertTriangle,
  UserCheck,
  Building,
  Calendar,
  Layers,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export default function ConflictDrawer() {
  const { activeConflictDrawer, setActiveConflictDrawer, assignBackup } = useRoster();

  if (!activeConflictDrawer) return null;

  const conflict = activeConflictDrawer;
  const isCritical = conflict.severity === 'CRITICAL_COVERAGE_GAP';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-white border-l border-slate-200 h-full overflow-y-auto shadow-2xl flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="p-5 border-b border-slate-200 flex items-start justify-between bg-slate-50">
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-xl ${
                  isCritical ? 'bg-rose-50 text-rose-600 border border-rose-200' : 'bg-amber-50 text-amber-600 border border-amber-200'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {isCritical ? 'Coverage Deficit Alert' : 'Schedule Policy Warning'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">Shift Diagnostics &amp; Coverage Recovery</p>
              </div>
            </div>
            <button
              onClick={() => setActiveConflictDrawer(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Conflict Details */}
          <div className="p-5 space-y-4">
            {/* Meta Tags */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 flex items-center gap-1.5 mb-1 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                  Date
                </span>
                <span className="font-bold text-slate-900">{conflict.date}</span>
              </div>

              {conflict.brandName && (
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 flex items-center gap-1.5 mb-1 font-medium">
                    <Building className="w-3.5 h-3.5 text-indigo-600" />
                    Brand
                  </span>
                  <span className="font-bold text-slate-900">{conflict.brandName}</span>
                </div>
              )}

              {conflict.processName && (
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 flex items-center gap-1.5 mb-1 font-medium">
                    <Layers className="w-3.5 h-3.5 text-indigo-600" />
                    Process
                  </span>
                  <span className="font-bold text-slate-900">{conflict.processName}</span>
                </div>
              )}

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 mb-1 block font-medium">Severity</span>
                <span
                  className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                    isCritical
                      ? 'bg-rose-100 text-rose-800 border border-rose-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  {conflict.severity.replace(/_/g, ' ')}
                </span>
              </div>
            </div>

            {/* Explanation box */}
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 leading-relaxed">
              <strong className="block text-rose-800 font-bold mb-1">Operational Diagnosis:</strong>
              {conflict.explanation}
            </div>

            {/* Suggested Smart Backups Section */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <h4 className="text-sm font-bold text-slate-900">Recommended Backup Candidates</h4>
                </div>
                <span className="text-[11px] text-slate-500 font-medium">Ranked by pod locality &amp; skill fit</span>
              </div>

              {conflict.suggestedBackups && conflict.suggestedBackups.length > 0 ? (
                <div className="space-y-2.5">
                  {conflict.suggestedBackups.map((candidate) => (
                    <div
                      key={candidate.employeeId}
                      className="p-3.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 hover:shadow-xs transition-all flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 font-bold text-xs">
                            {candidate.matchScore}%
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900">{candidate.employeeName}</div>
                            <div className="text-[11px] text-slate-500 font-medium">{candidate.podName}</div>
                          </div>
                        </div>

                        <button
                          onClick={() => assignBackup(conflict.id, candidate.employeeId)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-xs"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Assign</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>

                      <p className="text-xs text-slate-600 leading-normal pl-1 border-l-2 border-emerald-500/40 font-medium">
                        {candidate.reason}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500 font-medium">
                  No automatic backup candidates found matching this process skill with availability today. Consider re-allocating staff from a non-operating brand in Configuration Manager.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end">
          <button
            onClick={() => setActiveConflictDrawer(null)}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 transition-colors"
          >
            Close Panel
          </button>
        </div>
      </div>
    </div>
  );
}
