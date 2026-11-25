'use client';

import React from 'react';
import { useRoster } from '@/context/RosterContext';
import {
  X,
  Zap,
  Building,
  UserCheck,
  AlertTriangle,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';

export default function ImpactModal() {
  const { impactModalData, setImpactModalData, assignBackup, conflicts } = useRoster();

  if (!impactModalData) return null;

  const { date, affectedEmployee, affectedBrands, summarySentence } = impactModalData;

  const totalGaps = affectedBrands.filter((b) => b.hasCoverageGap).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
              <Zap className="w-5 h-5 fill-amber-500" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Absence Impact &amp; Cross-Brand Assessment</h3>
              <p className="text-xs text-slate-500 font-medium">
                Evaluating operational ripple effect for {affectedEmployee.name} on {date}
              </p>
            </div>
          </div>
          <button
            onClick={() => setImpactModalData(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Summary Box */}
          <div
            className={`p-3.5 rounded-xl border flex items-start gap-3 ${
              totalGaps > 0
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            {totalGaps > 0 ? (
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            ) : (
              <UserCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            )}
            <div className="text-xs leading-relaxed">
              <strong className="block font-bold mb-0.5 text-sm">
                {totalGaps > 0 ? 'Coverage Breach: Immediate Reassignment Needed' : 'No Operational Disruption'}
              </strong>
              {summarySentence}
            </div>
          </div>

          {/* Affected Brands breakdown */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Affected Brand Accounts ({affectedBrands.length}):
            </h4>

            {affectedBrands.map((item, idx) => {
              const matchingConflict = conflicts.find(
                (c) =>
                  c.date === date &&
                  c.brandId === item.brand.id &&
                  item.processes.includes(c.processName as any)
              );

              return (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border ${
                    item.hasCoverageGap
                      ? 'bg-rose-50/50 border-rose-200'
                      : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-indigo-600" />
                      <span className="font-bold text-sm text-slate-900">{item.brand.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200 font-medium">
                        {item.brand.operatingCalendarType}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 font-medium">Processes:</span>
                      {item.processes.map((p) => (
                        <span key={p} className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-100">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs mt-2 pt-2 border-t border-slate-200">
                    <div>
                      <span className="text-slate-500 font-medium">Required Staff: </span>
                      <span className="font-bold text-slate-900">{item.requiredStaff}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 font-medium">Available Active Staff: </span>
                      <span className={`font-bold ${item.availableStaff < item.requiredStaff ? 'text-rose-600 font-extrabold' : 'text-emerald-700'}`}>
                        {item.availableStaff}
                      </span>
                    </div>
                    {item.hasCoverageGap && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        CRITICAL GAP
                      </span>
                    )}
                  </div>

                  {/* Backup Recommendations for this brand */}
                  {item.hasCoverageGap && item.suggestedBackups.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-rose-200">
                      <div className="text-[11px] font-bold text-emerald-800 mb-2 flex items-center gap-1">
                        <span>Recommended Smart Backups for {item.brand.name}:</span>
                      </div>
                      <div className="space-y-2">
                        {item.suggestedBackups.map((candidate) => (
                          <div
                            key={candidate.employeeId}
                            className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between text-xs shadow-2xs"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900">{candidate.employeeName}</span>
                                <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                                  {candidate.matchScore}% Match
                                </span>
                                <span className="text-slate-500 text-[11px] font-medium">({candidate.podName})</span>
                              </div>
                              <p className="text-[11px] text-slate-600 mt-0.5 font-medium">{candidate.reason}</p>
                            </div>

                            {matchingConflict && (
                              <button
                                onClick={() => {
                                  assignBackup(matchingConflict.id, candidate.employeeId);
                                  setImpactModalData(null);
                                }}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-xs shrink-0 ml-2"
                              >
                                <span>Assign</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end">
          <button
            onClick={() => setImpactModalData(null)}
            className="px-4 py-2 rounded-lg text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-800 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
