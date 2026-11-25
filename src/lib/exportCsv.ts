import { Employee, Pod, RosterEntry } from '@/types/roster';
import { getDaysInMonth, formatDateStr } from './scheduler/dateUtils';

export function exportRosterToCSV(
  year: number,
  month: number,
  employees: Employee[],
  pods: Pod[],
  entries: RosterEntry[]
) {
  const daysInMonth = getDaysInMonth(year, month);
  const podMap = new Map<string, string>(pods.map((p) => [p.id, p.name]));

  // Build CSV Header
  const dayHeaders = Array.from({ length: daysInMonth }, (_, i) => `Day ${i + 1}`).join(',');
  let csv = `Employee ID,Employee Name,Role,Pod,Skills,${dayHeaders},Total Working Days\n`;

  // Build Rows
  employees.forEach((emp) => {
    const podName = podMap.get(emp.podId) || 'Unknown';
    const skillsStr = `"${emp.skills.join('; ')}"`;
    const empEntries = entries.filter((e) => e.employeeId === emp.id);

    let workingCount = 0;
    const dayStatuses: string[] = [];

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = formatDateStr(year, month, day);
      const entry = empEntries.find((e) => e.date === dateStr);
      const status = entry ? entry.status : 'OFF';
      if (status === 'WORKING') workingCount++;
      dayStatuses.push(status);
    }

    csv += `"${emp.id}","${emp.name}","${emp.role}","${podName}",${skillsStr},${dayStatuses.join(',')},${workingCount}\n`;
  });

  // Trigger browser download
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Roster_Export_${year}_${String(month).padStart(2, '0')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
