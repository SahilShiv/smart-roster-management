'use client';

import React, { useState } from 'react';
import { useRoster } from '@/context/RosterContext';
import { RosterStatus } from '@/types/roster';
import { X, Save, Calendar, User, Briefcase, AlertCircle } from 'lucide-react';

export default function CellEditModal() {
  const { editingEntry, setEditingEntry, updateEntryStatus, employees, brands } = useRoster();

  const [selectedStatus, setSelectedStatus] = useState<RosterStatus>(
    editingEntry ? editingEntry.status : 'WORKING'
  );
  const [notes, setNotes] = useState<string>(editingEntry?.notes || '');

  if (!editingEntry) return null;

  const employee = employees.find((e) => e.id === editingEntry.employeeId);
  const brandMap = new Map(brands.map((b) => [b.id, b.name]));
  const assignedBrandNames = editingEntry.assignedBrandIds
    .map((id) => brandMap.get(id) || id)
    .join(', ');

  const handleSave = () => {
    updateEntryStatus(editingEntry.id, selectedStatus, notes);
  };

  const statusOptions: { value: RosterStatus; label: string; desc: string; color: string }[] = [
    {
      value: 'WORKING',
      label: 'Working Shift',
      desc: 'Active on assigned brands & processes',
      color: 'border-emerald-300 bg-emerald-50 text-emerald-900',
    },
    {
      value: 'WEEKLY_OFF',
      label: 'Weekly Off (Rest Day)',
      desc: 'Scheduled weekly rest day',
      color: 'border-blue-200 bg-blue-50 text-blue-900',
    },
    {
      value: 'LEAVE',
      label: 'Leave (Planned/Sick)',
      desc: 'Official paid or medical leave',
      color: 'border-amber-300 bg-amber-50 text-amber-900',
    },
    {
      value: 'COMP_OFF',
      label: 'Compensatory Off',
      desc: 'Rest day earned from prior holiday/weekend work',
      color: 'border-sky-300 bg-sky-50 text-sky-900',
    },
    {
      value: 'PUBLIC_HOLIDAY',
      label: 'Public Holiday',
      desc: 'National or gazetted public holiday',
      color: 'border-purple-300 bg-purple-50 text-purple-900',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-700">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Edit Schedule Shift</h3>
              <p className="text-xs text-slate-500">Date: {editingEntry.date}</p>
            </div>
          </div>
          <button
            onClick={() => setEditingEntry(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {/* Employee & Brand Summary */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <div className="flex items-center gap-2 text-slate-800 font-bold">
              <User className="w-3.5 h-3.5 text-indigo-600" />
              <span>{employee?.name} ({employee?.role})</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 font-medium">
              <Briefcase className="w-3.5 h-3.5 text-emerald-600" />
              <span>Assigned: {assignedBrandNames || 'General Pod Operations'}</span>
            </div>
            {editingEntry.assignedProcesses.length > 0 && (
              <div className="flex items-center gap-1.5 pt-1">
                <span className="text-slate-500">Processes:</span>
                {editingEntry.assignedProcesses.map((p) => (
                  <span key={p} className="px-1.5 py-0.5 rounded bg-white text-slate-800 font-semibold text-[10px] border border-slate-200">
                    {p}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Status Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Select Shift Status:
            </label>
            <div className="space-y-2">
              {statusOptions.map((opt) => {
                const isSelected = selectedStatus === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSelectedStatus(opt.value)}
                    className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                      isSelected
                        ? opt.color + ' ring-2 ring-indigo-600/30 font-bold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">{opt.label}</div>
                      <div className="text-[11px] opacity-80 font-medium">{opt.desc}</div>
                    </div>
                    {isSelected && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Override Notes (Optional):
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Swapped shift with team member, emergency leave..."
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-indigo-50 border border-indigo-100 text-[11px] text-indigo-900">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-indigo-600" />
            <span>Saving immediately triggers live constraint validation & impact calculation across all assigned brands.</span>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
          <button
            onClick={() => setEditingEntry(null)}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Apply Shift Change</span>
          </button>
        </div>
      </div>
    </div>
  );
}
