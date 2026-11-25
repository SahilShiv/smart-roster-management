'use client';

import React, { useState } from 'react';
import { useRoster } from '@/context/RosterContext';
import {
  Plus,
  Trash2,
  Sliders,
  Calendar,
} from 'lucide-react';
import {
  Employee,
  Brand,
  BrandProcessRequirement,
  ResourceAllocation,
  LeaveOrCompOff,
  PublicHoliday,
  ProcessType,
  OperatingCalendarType,
} from '@/types/roster';
import { DAY_NAMES } from '@/lib/scheduler/dateUtils';

type ConfigSubTab = 'employees' | 'brands' | 'requirements' | 'allocations' | 'leaves_holidays';

export default function ConfigManagerView() {
  const {
    employees,
    brands,
    pods,
    requirements,
    allocations,
    leaves,
    holidays,
    addEmployee,
    deleteEmployee,
    addBrand,
    deleteBrand,
    addRequirement,
    deleteRequirement,
    addAllocation,
    deleteAllocation,
    addLeave,
    deleteLeave,
    addHoliday,
    deleteHoliday,
  } = useRoster();

  const [subTab, setSubTab] = useState<ConfigSubTab>('employees');

  // Form states for adding items
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpPodId, setNewEmpPodId] = useState(pods[0]?.id || 'pod-1');
  const [newEmpRole, setNewEmpRole] = useState<'Pod Lead' | 'Agent'>('Agent');
  const [newEmpPrefDay, setNewEmpPrefDay] = useState(0);

  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandPodId, setNewBrandPodId] = useState(pods[0]?.id || 'pod-1');
  const [newBrandCalendar, setNewBrandCalendar] = useState<OperatingCalendarType>('365_DAYS');

  const [newReqBrandId, setNewReqBrandId] = useState(brands[0]?.id || '');
  const [newReqProcess, setNewReqProcess] = useState<ProcessType>('CS');
  const [newReqMinStaff, setNewReqMinStaff] = useState(1);

  const [newLeaveEmpId, setNewLeaveEmpId] = useState(employees[0]?.id || '');
  const [newLeaveDate, setNewLeaveDate] = useState('2026-11-18');
  const [newLeaveType, setNewLeaveType] = useState<'PLANNED_LEAVE' | 'COMP_OFF' | 'SICK_LEAVE'>('PLANNED_LEAVE');

  const [newHolDate, setNewHolDate] = useState('2026-11-25');
  const [newHolName, setNewHolName] = useState('');

  const brandMap = new Map(brands.map((b) => [b.id, b.name]));
  const podMap = new Map(pods.map((p) => [p.id, p.name]));
  const empMap = new Map(employees.map((e) => [e.id, e.name]));

  // Handlers
  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpName.trim()) return;
    const newEmp: Employee = {
      id: `emp-custom-${Date.now()}`,
      name: newEmpName.trim(),
      role: newEmpRole,
      podId: newEmpPodId,
      skills: ['CS', 'ACC'],
      preferredWeekOffDay: Number(newEmpPrefDay),
      maxWorkingDaysPerWeek: 6,
    };
    addEmployee(newEmp);
    setNewEmpName('');
  };

  const handleAddBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBrandName.trim()) return;
    const newBrand: Brand = {
      id: `brand-custom-${Date.now()}`,
      name: newBrandName.trim(),
      podId: newBrandPodId,
      operatingCalendarType: newBrandCalendar,
    };
    addBrand(newBrand);
    setNewBrandName('');
  };

  const handleAddRequirement = (e: React.FormEvent) => {
    e.preventDefault();
    const newReq: BrandProcessRequirement = {
      id: `req-custom-${Date.now()}`,
      brandId: newReqBrandId,
      processName: newReqProcess,
      minStaffRequired: Number(newReqMinStaff),
    };
    addRequirement(newReq);
  };

  const handleAddLeave = (e: React.FormEvent) => {
    e.preventDefault();
    const newL: LeaveOrCompOff = {
      id: `leave-custom-${Date.now()}`,
      employeeId: newLeaveEmpId,
      date: newLeaveDate,
      type: newLeaveType,
      status: 'APPROVED',
    };
    addLeave(newL);
  };

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHolName.trim()) return;
    const newH: PublicHoliday = {
      id: `hol-custom-${Date.now()}`,
      date: newHolDate,
      name: newHolName.trim(),
    };
    addHoliday(newH);
    setNewHolName('');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-600" />
            <span>Rule & Staff Configuration Manager</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Modify employees, brand operating calendars, process coverage requirements, and leaves without touching any code.
          </p>
        </div>
      </div>

      {/* Sub tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setSubTab('employees')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            subTab === 'employees' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
          }`}
        >
          Employees ({employees.length})
        </button>
        <button
          onClick={() => setSubTab('brands')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            subTab === 'brands' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
          }`}
        >
          Brands ({brands.length})
        </button>
        <button
          onClick={() => setSubTab('requirements')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            subTab === 'requirements' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
          }`}
        >
          Process Rules ({requirements.length})
        </button>
        <button
          onClick={() => setSubTab('allocations')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            subTab === 'allocations' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
          }`}
        >
          Allocations ({allocations.length})
        </button>
        <button
          onClick={() => setSubTab('leaves_holidays')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            subTab === 'leaves_holidays' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
          }`}
        >
          Leaves & Holidays ({leaves.length + holidays.length})
        </button>
      </div>

      {/* SUB-TAB 1: Employees */}
      {subTab === 'employees' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddEmployee}
            className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center gap-3 text-xs"
          >
            <input
              type="text"
              placeholder="Full Employee Name..."
              value={newEmpName}
              onChange={(e) => setNewEmpName(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 placeholder-slate-400 flex-1 min-w-[180px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <select
              value={newEmpPodId}
              onChange={(e) => setNewEmpPodId(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
            >
              {pods.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <select
              value={newEmpRole}
              onChange={(e) => setNewEmpRole(e.target.value as any)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
            >
              <option value="Agent">Agent</option>
              <option value="Pod Lead">Pod Lead</option>
            </select>
            <select
              value={newEmpPrefDay}
              onChange={(e) => setNewEmpPrefDay(Number(e.target.value))}
              className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
            >
              {DAY_NAMES.map((d, idx) => (
                <option key={d} value={idx}>Pref: {d}</option>
              ))}
            </select>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Employee</span>
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <div className="max-h-[55vh] overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 sticky top-0 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="p-3">Name</th>
                    <th className="p-3">Role</th>
                    <th className="p-3">Pod</th>
                    <th className="p-3">Skills</th>
                    <th className="p-3">Preferred Off</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">{emp.name}</td>
                      <td className="p-3 text-slate-700">{emp.role}</td>
                      <td className="p-3 text-slate-700">{podMap.get(emp.podId)}</td>
                      <td className="p-3 text-slate-700">{emp.skills.join(', ')}</td>
                      <td className="p-3 font-bold text-indigo-700">{DAY_NAMES[emp.preferredWeekOffDay]}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => deleteEmployee(emp.id)}
                          className="p-1 rounded text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: Brands */}
      {subTab === 'brands' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddBrand}
            className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center gap-3 text-xs"
          >
            <input
              type="text"
              placeholder="Brand Name..."
              value={newBrandName}
              onChange={(e) => setNewBrandName(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 placeholder-slate-400 flex-1 min-w-[180px]"
            />
            <select
              value={newBrandPodId}
              onChange={(e) => setNewBrandPodId(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
            >
              {pods.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <select
              value={newBrandCalendar}
              onChange={(e) => setNewBrandCalendar(e.target.value as any)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
            >
              <option value="365_DAYS">365_DAYS (Mon-Sun + Holidays)</option>
              <option value="NO_PUBLIC_HOLIDAYS">NO_PUBLIC_HOLIDAYS (Sundays Open, Holidays Off)</option>
              <option value="NO_SUNDAYS_AND_HOLIDAYS">NO_SUNDAYS_AND_HOLIDAYS (Mon-Sat only)</option>
            </select>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Brand</span>
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <div className="max-h-[55vh] overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 sticky top-0 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="p-3">Brand Name</th>
                    <th className="p-3">Assigned Pod</th>
                    <th className="p-3">Operating Calendar</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {brands.map((brand) => (
                    <tr key={brand.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">{brand.name}</td>
                      <td className="p-3 text-slate-700">{podMap.get(brand.podId)}</td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-indigo-700 font-bold border border-slate-200">
                          {brand.operatingCalendarType}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => deleteBrand(brand.id)}
                          className="p-1 rounded text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: Requirements */}
      {subTab === 'requirements' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddRequirement}
            className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center gap-3 text-xs"
          >
            <select
              value={newReqBrandId}
              onChange={(e) => setNewReqBrandId(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 flex-1 min-w-[180px]"
            >
              {brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <select
              value={newReqProcess}
              onChange={(e) => setNewReqProcess(e.target.value as any)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
            >
              <option value="CS">Customer Support (CS)</option>
              <option value="ACC">Abandoned Cart Conversion (ACC)</option>
              <option value="NDR">Non-Delivery Report (NDR)</option>
              <option value="Retention">Customer Retention</option>
            </select>
            <div className="flex items-center gap-2">
              <span className="text-slate-600 font-medium">Min Staff:</span>
              <input
                type="number"
                min="1"
                max="5"
                value={newReqMinStaff}
                onChange={(e) => setNewReqMinStaff(Number(e.target.value))}
                className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 w-20 text-center font-bold"
              />
            </div>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Process Rule</span>
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
            <div className="max-h-[55vh] overflow-y-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-100 sticky top-0 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="p-3">Brand</th>
                    <th className="p-3">Process</th>
                    <th className="p-3">Min Staff Required</th>
                    <th className="p-3">Calendar Override</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requirements.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-slate-900">{brandMap.get(req.brandId)}</td>
                      <td className="p-3 text-indigo-700 font-bold">{req.processName}</td>
                      <td className="p-3 text-slate-800 font-semibold">{req.minStaffRequired} staff/day</td>
                      <td className="p-3 text-slate-500">{req.overrideCalendarType || 'Default Brand Calendar'}</td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => deleteRequirement(req.id)}
                          className="p-1 rounded text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: Allocations */}
      {subTab === 'allocations' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
          <div className="p-3 bg-slate-50 border-b border-slate-200 text-xs text-slate-600 font-medium">
            Resource allocations determine which employee handles which brand process and their allocation percentage.
          </div>
          <div className="max-h-[60vh] overflow-y-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-100 sticky top-0 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-3">Employee</th>
                  <th className="p-3">Brand</th>
                  <th className="p-3">Process</th>
                  <th className="p-3">Allocation %</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allocations.map((alloc) => (
                  <tr key={alloc.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{empMap.get(alloc.employeeId)}</td>
                    <td className="p-3 text-slate-700">{brandMap.get(alloc.brandId)}</td>
                    <td className="p-3 text-indigo-700 font-bold">{alloc.processName}</td>
                    <td className="p-3 text-slate-800 font-semibold">{alloc.allocationPercentage}%</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => deleteAllocation(alloc.id)}
                        className="p-1 rounded text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: Leaves & Holidays */}
      {subTab === 'leaves_holidays' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-600" />
              <span>Leaves & Comp-Offs</span>
            </h3>

            <form onSubmit={handleAddLeave} className="space-y-2 text-xs">
              <select
                value={newLeaveEmpId}
                onChange={(e) => setNewLeaveEmpId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
              >
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={newLeaveDate}
                  onChange={(e) => setNewLeaveDate(e.target.value)}
                  className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 flex-1 font-medium"
                />
                <select
                  value={newLeaveType}
                  onChange={(e) => setNewLeaveType(e.target.value as any)}
                  className="bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 flex-1 font-medium"
                >
                  <option value="PLANNED_LEAVE">Planned Leave</option>
                  <option value="COMP_OFF">Compensatory Off</option>
                  <option value="SICK_LEAVE">Sick Leave</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold transition-colors shadow-2xs"
              >
                Add Leave Record
              </button>
            </form>

            <div className="space-y-1 max-h-[35vh] overflow-y-auto">
              {leaves.map((l) => (
                <div
                  key={l.id}
                  className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900">{empMap.get(l.employeeId)}</span>
                    <div className="text-[10px] text-amber-800 font-semibold">
                      {l.date} &bull; {l.type.replace('_', ' ')}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteLeave(l.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-600" />
              <span>Declared Public Holidays</span>
            </h3>

            <form onSubmit={handleAddHoliday} className="space-y-2 text-xs">
              <input
                type="text"
                placeholder="Holiday Name (e.g. Diwali)..."
                value={newHolName}
                onChange={(e) => setNewHolName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 placeholder-slate-400 font-medium"
              />
              <input
                type="date"
                value={newHolDate}
                onChange={(e) => setNewHolDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold transition-colors shadow-2xs"
              >
                Declare Public Holiday
              </button>
            </form>

            <div className="space-y-1 max-h-[35vh] overflow-y-auto">
              {holidays.map((h) => (
                <div
                  key={h.id}
                  className="p-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900">{h.name}</span>
                    <div className="text-[10px] text-purple-700 font-semibold">{h.date}</div>
                  </div>
                  <button
                    onClick={() => deleteHoliday(h.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
