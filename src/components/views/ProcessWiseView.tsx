'use client';

import React, { useState } from 'react';
import { useRoster } from '@/context/RosterContext';
import { getDaysInMonth, formatDateStr, getDayOfWeek, DAY_NAMES, isBrandOperatingOnDate } from '@/lib/scheduler/dateUtils';
import { Layers } from 'lucide-react';
import { ProcessType } from '@/types/roster';

const PROCESSES: { type: ProcessType; label: string; desc: string; color: string }[] = [
  { type: 'CS', label: 'Customer Support (CS)', desc: 'Omnichannel email, live chat & inbound voice support', color: 'text-indigo-700 bg-indigo-50 border-indigo-200' },
  { type: 'ACC', label: 'Abandoned Cart Conversion (ACC)', desc: 'WhatsApp & outbound conversion recovery campaigns', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { type: 'NDR', label: 'Non-Delivery Report (NDR)', desc: 'Courier escalation, address re-attempt & RTO prevention', color: 'text-amber-700 bg-amber-50 border-amber-200' },
  { type: 'Retention', label: 'Customer Retention & VIP', desc: 'Loyalty programs, repurchase reminders & escalations', color: 'text-purple-700 bg-purple-50 border-purple-200' },
];

export default function ProcessWiseView() {
  const { year, month, requirements, allocations, brands, employees, entries, holidays } = useRoster();
  const [selectedProcess, setSelectedProcess] = useState<ProcessType>('CS');

  const daysInMonth = getDaysInMonth(year, month);
  const brandMap = new Map(brands.map((b) => [b.id, b]));

  // Index entries by `date_empId`
  const entryIndex = new Map();
  entries.forEach((e) => {
    entryIndex.set(`${e.date}_${e.employeeId}`, e);
  });

  // Brands requiring selectedProcess
  const relevantReqs = requirements.filter((r) => r.processName === selectedProcess);
  const relevantBrandIds = Array.from(new Set(relevantReqs.map((r) => r.brandId)));

  // Qualified employees for selectedProcess
  const skilledEmployees = employees.filter((e) => e.skills.includes(selectedProcess));

  return (
    <div className="space-y-5">
      {/* Process Selection Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {PROCESSES.map((proc) => {
          const isSelected = selectedProcess === proc.type;
          const assignedBrandsCount = requirements.filter((r) => r.processName === proc.type).length;
          const qualifiedStaffCount = employees.filter((e) => e.skills.includes(proc.type)).length;

          return (
            <button
              key={proc.type}
              onClick={() => setSelectedProcess(proc.type)}
              className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-white border-indigo-600 shadow-sm ring-2 ring-indigo-500/20'
                  : 'bg-white/80 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${proc.color}`}>
                    {proc.type}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {assignedBrandsCount} Brands
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">{proc.label}</h3>
                <p className="text-xs text-slate-500 line-clamp-2">{proc.desc}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between font-medium">
                <span>Total Qualified Agents:</span>
                <strong className="text-indigo-700 font-bold">{qualifiedStaffCount} Staff</strong>
              </div>
            </button>
          );
        })}
      </div>

      {/* Cross-Brand Staffing Matrix for Selected Process */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>Cross-Brand Daily Staffing: {selectedProcess}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Breakdown of brand demands and scheduled staff for each day of the month.
            </p>
          </div>
          <div className="text-xs text-slate-600 font-medium">
            {relevantBrandIds.length} Brands demand {selectedProcess} coverage
          </div>
        </div>

        {/* Daily Total Staffing Bar Chart / Aggregate Row */}
        <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-300">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-100 sticky top-0 z-10 text-slate-700 border-b border-slate-200">
              <tr>
                <th className="p-2.5 min-w-[200px]">Brand</th>
                <th className="p-2.5 min-w-[80px]">Required</th>
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                  const dateStr = formatDateStr(year, month, day);
                  const dow = getDayOfWeek(dateStr);
                  const isWeekend = dow === 0 || dow === 6;
                  return (
                    <th
                      key={day}
                      className={`p-1 text-center min-w-[34px] ${
                        isWeekend ? 'bg-slate-200/70 text-slate-900 font-semibold' : ''
                      }`}
                    >
                      <div className={`text-[9px] ${dow === 0 ? 'text-rose-600 font-bold' : 'text-slate-500'}`}>
                        {DAY_NAMES[dow]}
                      </div>
                      <div className="font-bold">{day}</div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {relevantBrandIds.map((brandId) => {
                const brand = brandMap.get(brandId);
                if (!brand) return null;

                const req = requirements.find((r) => r.brandId === brandId && r.processName === selectedProcess);
                if (!req) return null;

                const brandAllocs = allocations.filter(
                  (a) => a.brandId === brandId && a.processName === selectedProcess
                );

                return (
                  <tr key={brandId} className="hover:bg-indigo-50/20">
                    <td className="p-2.5 font-bold text-slate-900">
                      <div>{brand.name}</div>
                      <div className="text-[10px] text-slate-500 font-medium">{brand.operatingCalendarType}</div>
                    </td>
                    <td className="p-2.5 text-slate-700">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold">
                        {req.minStaffRequired} staff
                      </span>
                    </td>

                    {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                      const dateStr = formatDateStr(year, month, day);
                      const dow = getDayOfWeek(dateStr);
                      const isWeekend = dow === 0 || dow === 6;
                      const { isOperating } = isBrandOperatingOnDate(dateStr, brand, req, holidays);

                      if (!isOperating) {
                        return (
                          <td key={day} className={`p-1 text-center text-slate-400 ${isWeekend ? 'bg-slate-50/70' : ''}`}>
                            <span className="text-[10px]">-</span>
                          </td>
                        );
                      }

                      // Count active staff
                      let workingCount = 0;
                      brandAllocs.forEach((a) => {
                        const entry = entryIndex.get(`${dateStr}_${a.employeeId}`);
                        if (entry && entry.status === 'WORKING') workingCount++;
                      });

                      const isShortfall = workingCount < req.minStaffRequired;

                      return (
                        <td key={day} className={`p-1 text-center ${isWeekend ? 'bg-slate-50/70' : ''}`}>
                          <span
                            className={`w-6 h-6 rounded border text-[10px] font-bold inline-flex items-center justify-center ${
                              isShortfall
                                ? 'bg-rose-100 text-rose-800 border-rose-300 font-bold'
                                : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            }`}
                          >
                            {workingCount}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
