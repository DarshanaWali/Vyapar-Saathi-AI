import React, { useState } from 'react';
import { Plus, Trash2, UserCheck } from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { PageHeader } from '../components/layout/AppShell';
import {
  Modal,
  Panel,
  PanelHeader,
  SectionTabs,
  StatTile,
  StatusBadge,
  TabItem,
} from '../components/ui/Primitives';
import { Employee } from '../types/business';
import { formatDateShort, formatINR } from '../utils/formatters';

type EmployeeTab = 'directory' | 'attendance' | 'workload';

export function EmployeesWorkloadPage() {
  const {
    state,
    metrics,
    updateProfile,
    addEmployee,
    removeEmployee,
    updateEmployeeAttendance,
    addTask,
    toggleTaskStatus,
  } = useBusiness();

  const [activeTab, setActiveTab] = useState<EmployeeTab>('directory');
  const [empModalOpen, setEmpModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  // Add Employee Form
  const [eName, setEName] = useState('');
  const [eRole, setERole] = useState('Beading & Assembly Helper');
  const [eHours, setEHours] = useState('12');
  const [eRate, setERate] = useState('160');

  // Add Task Form
  const [tTitle, setTTitle] = useState('');
  const [tAssigneeId, setTAssigneeId] = useState('');
  const [tDue, setTDue] = useState('2026-12-07');
  const [tHours, setTHours] = useState('3');
  const [tPriority, setTPriority] = useState<'High' | 'Normal'>('Normal');

  const isZeroEmployee = state.profile.zeroEmployeeMode || state.employees.length === 0;

  const tabs: TabItem<EmployeeTab>[] = [
    {
      id: 'directory',
      label: 'Employee Directory',
      count: state.profile.zeroEmployeeMode ? 0 : state.employees.length,
    },
    { id: 'attendance', label: 'Attendance & Work Records' },
    { id: 'workload', label: 'Workload & Task Allocation', count: state.tasks.length },
  ];

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eName.trim()) return;
    addEmployee({
      name: eName.trim(),
      role: eRole.trim() || 'Studio Helper',
      employmentType: 'Part-time Artisan',
      phone: '+91 98000 00000',
      weeklyCapacityHours: Math.max(4, Number(eHours) || 12),
      assignedHoursThisWeek: 0,
      attendanceStatus: 'Present',
      hourlyRate: Math.max(50, Number(eRate) || 150),
      skills: ['Assembly', 'Packaging'],
    });
    setEName('');
    setEmpModalOpen(false);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim()) return;
    const emp = state.employees.find((x) => x.id === tAssigneeId);
    addTask({
      title: tTitle.trim(),
      assignedEmployeeId: emp?.id,
      assignedLabel: emp ? emp.name : `${state.profile.ownerName} (Owner)`,
      dueDate: tDue,
      estimatedHours: Math.max(0.5, Number(tHours) || 2),
      status: 'Pending',
      priority: tPriority,
    });
    setTTitle('');
    setTaskModalOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Employees & Workload"
        description="Team or solo-owner capacity, artisan attendance, and production task deadlines"
        primaryAction={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTaskModalOpen(true)}
              className="vs-btn-secondary inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Assign Task
            </button>
            <button
              type="button"
              onClick={() => setEmpModalOpen(true)}
              className="vs-btn-primary inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Helper
            </button>
          </div>
        }
      />

      <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
        {/* Zero-employee support banner */}
        <Panel tinted className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
          <div>
            <span className="font-semibold text-charcoal">
              {isZeroEmployee
                ? 'Solo Owner Operation Mode (0 Employees)'
                : `Studio Team Active (${state.employees.length} helpers + Owner)`}
            </span>
            <p className="mt-0.5 text-[11px] text-charcoal/75">
              Vyapar Saathi AI recalculates weekly studio hours and campaign safety automatically when you run solo or with helpers.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              updateProfile({ zeroEmployeeMode: !state.profile.zeroEmployeeMode })
            }
            className={`rounded border px-3 py-1.5 text-xs font-medium cursor-pointer ${
              state.profile.zeroEmployeeMode
                ? 'bg-peacock text-ivory border-peacock'
                : 'bg-ivory text-charcoal border-sand'
            }`}
          >
            {state.profile.zeroEmployeeMode ? 'Switch to Team Mode' : 'Test Zero-Employee Mode'}
          </button>
        </Panel>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatTile
            label="Total Weekly Capacity"
            value={`${metrics.totalWeeklyCapacityHours} hrs`}
            hint={`Owner ${state.profile.ownerWeeklyHoursAvailable} hrs + Helpers`}
            tone="peacock"
          />
          <StatTile
            label="Committed This Week"
            value={`${metrics.committedHours} hrs`}
            hint={`${metrics.capacityUtilizationPct}% utilised`}
            tone={metrics.capacityUtilizationPct > 85 ? 'terracotta' : 'neutral'}
          />
          <StatTile
            label="Active Helpers"
            value={state.profile.zeroEmployeeMode ? '0 (Solo)' : String(state.employees.length)}
            hint="Optional part-time artisans"
          />
          <StatTile
            label="Open Tasks"
            value={String(state.tasks.filter((t) => t.status !== 'Completed').length)}
            hint="Linked to order deadlines"
          />
        </div>

        <SectionTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'directory' && (
          <Panel>
            <PanelHeader
              title="Studio Team & Owner Capacity"
              subtitle="Supports home-based businesses with zero employees as well as part-time artisans"
            />
            {isZeroEmployee ? (
              <div className="p-6 text-center text-xs space-y-2">
                <UserCheck className="mx-auto h-6 w-6 text-peacock" />
                <div className="font-semibold text-charcoal">
                  Operating as a Solo Entrepreneur ({state.profile.ownerName})
                </div>
                <p className="text-charcoal/75 max-w-md mx-auto">
                  All {state.profile.ownerWeeklyHoursAvailable} weekly studio hours and active tasks are routed to the owner. Add an artisan anytime if you hire seasonal help.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-sand">
                {state.employees.map((emp) => (
                  <div
                    key={emp.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-charcoal">{emp.name}</span>
                        <StatusBadge tone="sand">{emp.employmentType}</StatusBadge>
                      </div>
                      <div className="text-[11px] text-charcoal/75">
                        {emp.role} • {formatINR(emp.hourlyRate)}/hr • Skills: {emp.skills.join(', ')}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="tabular-nums text-[11px] text-charcoal/80">
                        {emp.assignedHoursThisWeek}/{emp.weeklyCapacityHours} hrs assigned
                      </span>
                      <button
                        type="button"
                        onClick={() => removeEmployee(emp.id)}
                        className="rounded border border-sand p-1.5 text-charcoal/70 hover:bg-terracotta/15 cursor-pointer"
                        title="Remove helper"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        )}

        {activeTab === 'attendance' && (
          <Panel>
            <PanelHeader
              title="Attendance & Work Hours"
              subtitle="Track daily availability before committing rush order deadlines"
            />
            <div className="divide-y divide-sand">
              <div className="flex items-center justify-between px-4 py-3 text-xs bg-sand/15">
                <div>
                  <span className="font-semibold text-charcoal">
                    {state.profile.ownerName} (Owner)
                  </span>
                  <div className="text-[11px] text-charcoal/70">
                    {state.profile.ownerHoursCommitted}/{state.profile.ownerWeeklyHoursAvailable} hrs committed this week
                  </div>
                </div>
                <StatusBadge tone="peacock">Active Maker</StatusBadge>
              </div>
              {!isZeroEmployee &&
                state.employees.map((emp) => (
                  <div
                    key={emp.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-charcoal">{emp.name}</div>
                      <div className="text-[11px] text-charcoal/70">
                        {emp.role} • {emp.assignedHoursThisWeek} hrs logged this week
                      </div>
                    </div>
                    <select
                      value={emp.attendanceStatus}
                      onChange={(e) =>
                        updateEmployeeAttendance(
                          emp.id,
                          e.target.value as Employee['attendanceStatus']
                        )
                      }
                      className="vs-input px-2.5 py-1 text-xs"
                    >
                      <option value="Present">Present</option>
                      <option value="Half-Day">Half-Day</option>
                      <option value="Flexible">Flexible</option>
                      <option value="Leave">On Leave</option>
                    </select>
                  </div>
                ))}
            </div>
          </Panel>
        )}

        {activeTab === 'workload' && (
          <Panel>
            <PanelHeader
              title="Workload & Task Allocation"
              subtitle="Click status pill to progress Pending → In Progress → Completed"
            />
            <div className="divide-y divide-sand">
              {state.tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-charcoal">{task.title}</span>
                      {task.priority === 'High' && (
                        <StatusBadge tone="terracotta">High Priority</StatusBadge>
                      )}
                    </div>
                    <div className="mt-0.5 text-[11px] text-charcoal/75">
                      Assigned: {state.profile.zeroEmployeeMode ? `${state.profile.ownerName} (Solo)` : task.assignedLabel} •{' '}
                      {task.estimatedHours} hrs • Due {formatDateShort(task.dueDate)}
                      {task.linkedOrderNumber ? ` • Order ${task.linkedOrderNumber}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleTaskStatus(task.id)}
                    className={`rounded border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                      task.status === 'Completed'
                        ? 'bg-peacock text-ivory border-peacock'
                        : task.status === 'In Progress'
                          ? 'bg-sand/60 text-charcoal border-sand'
                          : 'bg-ivory text-charcoal border-sand'
                    }`}
                  >
                    {task.status}
                  </button>
                </div>
              ))}
            </div>
          </Panel>
        )}
      </div>

      <Modal open={empModalOpen} onClose={() => setEmpModalOpen(false)} title="Add Artisan / Helper">
        <form onSubmit={handleAddEmployee} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium">Full Name</label>
            <input
              type="text"
              required
              value={eName}
              onChange={(e) => setEName(e.target.value)}
              className="vs-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium">Role</label>
            <input
              type="text"
              value={eRole}
              onChange={(e) => setERole(e.target.value)}
              className="vs-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Weekly Capacity (Hours)</label>
              <input
                type="number"
                min={2}
                value={eHours}
                onChange={(e) => setEHours(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Hourly Rate (₹)</label>
              <input
                type="number"
                min={50}
                value={eRate}
                onChange={(e) => setERate(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEmpModalOpen(false)}
              className="vs-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="vs-btn-primary px-4 py-1.5 text-xs font-medium cursor-pointer">
              Save Helper
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={taskModalOpen} onClose={() => setTaskModalOpen(false)} title="Assign Studio Task">
        <form onSubmit={handleAddTask} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-medium">Task Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Pack 8 clay earring sets for weekend pop-up"
              value={tTitle}
              onChange={(e) => setTTitle(e.target.value)}
              className="vs-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Assign To</label>
              <select
                value={tAssigneeId}
                onChange={(e) => setTAssigneeId(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs"
              >
                <option value="">{state.profile.ownerName} (Owner)</option>
                {!state.profile.zeroEmployeeMode &&
                  state.employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-medium">Due Date</label>
              <input
                type="date"
                value={tDue}
                onChange={(e) => setTDue(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-medium">Estimated Hours</label>
              <input
                type="number"
                step="0.5"
                min={0.5}
                value={tHours}
                onChange={(e) => setTHours(e.target.value)}
                className="vs-input w-full px-3 py-2 text-xs tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium">Priority</label>
              <select
                value={tPriority}
                onChange={(e) => setTPriority(e.target.value as 'High' | 'Normal')}
                className="vs-input w-full px-3 py-2 text-xs"
              >
                <option value="Normal">Normal</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTaskModalOpen(false)}
              className="vs-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="vs-btn-primary px-4 py-1.5 text-xs font-medium cursor-pointer">
              Assign Task
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
