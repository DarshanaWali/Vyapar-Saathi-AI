import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  Truck,
  UserCog,
  Megaphone,
  Sparkles,
  Bell,
  Menu,
  X,
  Settings,
  Building2,
  RotateCcw,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext';
import { Modal, StatusBadge } from '../ui/Primitives';
import { BusinessMode, OwnerPriority, RegistrationStatus } from '../../types/business';

interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/finance', label: 'Finance', icon: IndianRupee },
  { path: '/sales-orders', label: 'Sales & Orders', icon: ShoppingBag },
  { path: '/products-inventory', label: 'Products & Inventory', icon: Package },
  { path: '/customers', label: 'Customers', icon: Users },
  { path: '/vendors-procurement', label: 'Vendors & Procurement', icon: Truck },
  { path: '/employees-workload', label: 'Employees & Workload', icon: UserCog },
  { path: '/marketing-growth', label: 'Marketing & Growth', icon: Megaphone },
  { path: '/vyapar-saathi-ai', label: 'Vyapar Saathi AI', icon: Sparkles },
];

export function BrandLogoMark() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="28" height="28" rx="6" fill="#075B62" />
      <path
        d="M8.5 9.5L14 19.5L19.5 9.5"
        stroke="#EFE9DC"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="8.5" r="2.2" fill="#C77C5B" />
    </svg>
  );
}

export function PageHeader({
  title,
  description,
  primaryAction,
}: {
  title: string;
  description: string;
  primaryAction?: React.ReactNode;
}) {
  const { state, metrics, updateDecisionStatus } = useBusiness();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const pendingDecisions = state.decisions.filter((d) => d.status === 'Pending');
  const pendingDrafts = state.whatsappDrafts.filter((w) => w.status === 'Pending Owner Review');
  const alertCount = pendingDecisions.length + pendingDrafts.length;

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-sand bg-ivory/95 backdrop-blur-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0 pl-10 lg:pl-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-lg font-semibold tracking-tight text-charcoal">
                {title}
              </h1>
              <span className="hidden rounded border border-sand bg-sand/35 px-2 py-0.5 text-[10px] font-medium text-charcoal sm:inline-block">
                {state.profile.businessMode} Mode
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-charcoal/75">{description}</p>
          </div>

          <div className="flex items-center gap-2">
            {primaryAction}

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications and pending decisions"
                className="vs-btn-secondary relative inline-flex h-9 items-center gap-1.5 px-2.5 text-xs font-medium cursor-pointer"
              >
                <Bell className="h-4 w-4 text-peacock" />
                <span className="hidden sm:inline">Alerts</span>
                {alertCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-semibold text-ivory tabular-nums">
                    {alertCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="vs-surface absolute right-0 mt-2 w-80 sm:w-96 shadow-lg z-30">
                  <div className="flex items-center justify-between border-b border-sand px-3.5 py-2.5">
                    <span className="text-xs font-semibold text-charcoal">
                      Attention Required ({alertCount})
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-charcoal/70 hover:text-charcoal cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="max-h-80 divide-y divide-sand overflow-y-auto">
                    {pendingDrafts.map((draft) => (
                      <div key={draft.id} className="p-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge tone="terracotta">WhatsApp Draft</StatusBadge>
                          <span className="text-[11px] text-charcoal/65">{draft.receivedAt}</span>
                        </div>
                        <p className="mt-1 font-medium text-charcoal">
                          {draft.customerName}: {draft.extractedIntent}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            navigate('/sales-orders');
                          }}
                          className="mt-1.5 text-[11px] font-semibold text-peacock hover:underline cursor-pointer"
                        >
                          Review in Sales & Orders →
                        </button>
                      </div>
                    ))}
                    {pendingDecisions.map((dec) => (
                      <div key={dec.id} className="p-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <StatusBadge tone={dec.urgency === 'High' ? 'terracotta' : 'sand'}>
                            {dec.category}
                          </StatusBadge>
                          <span className="text-[11px] text-charcoal/65">Due {dec.deadline}</span>
                        </div>
                        <p className="mt-1 font-medium text-charcoal">{dec.title}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateDecisionStatus(dec.id, 'Approved')}
                            className="rounded border border-peacock bg-peacock px-2 py-0.5 text-[11px] font-medium text-ivory cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              navigate(dec.linkedRoute);
                            }}
                            className="text-[11px] font-medium text-peacock hover:underline cursor-pointer"
                          >
                            Inspect →
                          </button>
                        </div>
                      </div>
                    ))}
                    {alertCount === 0 && (
                      <div className="p-4 text-center text-xs text-charcoal/70">
                        All pending decisions and WhatsApp drafts have been reviewed.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="vs-btn-secondary inline-flex h-9 items-center gap-2 px-2.5 text-xs font-medium cursor-pointer"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-peacock text-[10px] font-semibold text-ivory">
                {state.profile.ownerName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)}
              </span>
              <span className="hidden md:inline">{state.profile.ownerName}</span>
            </button>
          </div>
        </div>
      </header>

      <ProfileSettingsModal open={profileOpen} onClose={() => setProfileOpen(false)} metricsCapacity={metrics.capacityUtilizationPct} />
    </>
  );
}

function ProfileSettingsModal({
  open,
  onClose,
  metricsCapacity,
}: {
  open: boolean;
  onClose: () => void;
  metricsCapacity: number;
}) {
  const {
    state,
    backendReachable,
    databaseConnected,
    authenticatedOwner,
    authBusy,
    authError,
    loginToBackend,
    registerToBackend,
    logoutBackend,
    syncProfileToBackend,
    updateProfile,
    resetDemoData,
  } = useBusiness();

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [loginEmail, setLoginEmail] = useState('ananya@mittimoti.demo');
  const [loginPassword, setLoginPassword] = useState('DemoPass@2026');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regBusinessName, setRegBusinessName] = useState('');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const priorities: OwnerPriority[] = [
    'Profitability',
    'Stability',
    'Growth',
    'Reduced Workload',
    'Cash Preservation',
  ];
  const modes: BusinessMode[] = ['Manufacturer', 'Reseller'];
  const regStatuses: RegistrationStatus[] = ['Registered', 'Unregistered', 'Not sure'];

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    setSaveMessage(null);
    setSaveError(null);
    try {
      await syncProfileToBackend();
      setSaveMessage(
        authenticatedOwner
          ? 'Saved Business Profile to MySQL backend.'
          : 'Saved locally (Demo fallback mode).'
      );
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save profile to backend.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    setSaveError(null);
    try {
      await loginToBackend(loginEmail, loginPassword);
      setSaveMessage('Connected to Spring Boot & MySQL. Profile synced.');
    } catch {
      // error exposed via authError
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveMessage(null);
    setSaveError(null);
    try {
      await registerToBackend({
        fullName: regName,
        email: regEmail,
        password: regPassword,
        businessName: regBusinessName,
        businessCategory: state.profile.category,
        businessModel: state.profile.businessMode,
        registrationStatus: state.profile.registrationStatus,
        employeeCount: state.profile.employeeCount,
        preferredLanguage: state.profile.preferredLanguage,
        location: state.profile.location,
        seedSampleCatalogue: true,
      });
      setSaveMessage('Registered new owner & business profile in MySQL.');
    } catch {
      // error exposed via authError
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Business Identity & Owner Preferences"
      subtitle="Owner-aware constraints used across capacity, finance, and AI recommendations"
    >
      <div className="space-y-4 text-xs">
        {/* Backend & MySQL Connectivity Strip */}
        <div className="vs-surface-tinted p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {authenticatedOwner && backendReachable ? (
                <CheckCircle2 className="h-4 w-4 text-peacock shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 text-terracotta shrink-0" />
              )}
              <span className="font-semibold text-charcoal">
                {authenticatedOwner && backendReachable
                  ? `Connected to MySQL Backend (${authenticatedOwner.email})`
                  : backendReachable
                    ? `Backend Reachable (MySQL: ${databaseConnected ? 'Connected' : 'Disconnected'}) — Sign in to persist`
                    : 'Backend Offline — Running on Local Demo Fallback'}
              </span>
            </div>
            {authenticatedOwner && (
              <button
                type="button"
                onClick={logoutBackend}
                className="vs-btn-secondary px-2.5 py-1 text-[11px] cursor-pointer"
              >
                Disconnect / Demo Mode
              </button>
            )}
          </div>

          {!authenticatedOwner && (
            <div className="border-t border-sand pt-2.5 space-y-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAuthTab('login')}
                  className={`rounded border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                    authTab === 'login'
                      ? 'bg-peacock text-ivory border-peacock'
                      : 'bg-ivory text-charcoal border-sand'
                  }`}
                >
                  Owner Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('register')}
                  className={`rounded border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                    authTab === 'register'
                      ? 'bg-peacock text-ivory border-peacock'
                      : 'bg-ivory text-charcoal border-sand'
                  }`}
                >
                  Register New Business
                </button>
              </div>

              {authTab === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    type="email"
                    required
                    placeholder="Owner email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="vs-input px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="password"
                    required
                    placeholder="Password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="vs-input px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={authBusy || !backendReachable}
                    className="vs-btn-primary px-3 py-1.5 text-xs font-medium cursor-pointer"
                  >
                    {authBusy ? 'Signing In...' : 'Sign In & Sync'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Owner Full Name"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="vs-input px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Business Name"
                    value={regBusinessName}
                    onChange={(e) => setRegBusinessName(e.target.value)}
                    className="vs-input px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Owner Email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="vs-input px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Password (min 6 chars)"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="vs-input px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={authBusy || !backendReachable}
                    className="vs-btn-primary sm:col-span-2 px-3 py-1.5 text-xs font-medium cursor-pointer"
                  >
                    {authBusy ? 'Creating Account...' : 'Create Owner & Business in MySQL'}
                  </button>
                </form>
              )}

              {authError && <p className="text-[11px] font-medium text-terracotta">{authError}</p>}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block font-medium text-charcoal">Business Name</label>
            <input
              type="text"
              value={state.profile.businessName}
              onChange={(e) => updateProfile({ businessName: e.target.value })}
              className="vs-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-charcoal">Business Category</label>
            <input
              type="text"
              value={state.profile.category}
              onChange={(e) => updateProfile({ category: e.target.value })}
              className="vs-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-charcoal">Business Model</label>
            <select
              value={state.profile.businessMode}
              onChange={(e) => updateProfile({ businessMode: e.target.value as BusinessMode })}
              className="vs-input w-full px-3 py-2 text-xs"
            >
              {modes.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-charcoal">Registration Status</label>
            <select
              value={state.profile.registrationStatus}
              onChange={(e) =>
                updateProfile({ registrationStatus: e.target.value as RegistrationStatus })
              }
              className="vs-input w-full px-3 py-2 text-xs"
            >
              {regStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-charcoal">Employee Count</label>
            <input
              type="number"
              min={0}
              value={state.profile.employeeCount}
              onChange={(e) => {
                const count = Math.max(0, Number(e.target.value) || 0);
                updateProfile({ employeeCount: count, zeroEmployeeMode: count === 0 });
              }}
              className="vs-input w-full px-3 py-2 text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-charcoal">Preferred Language</label>
            <select
              value={state.profile.preferredLanguage}
              onChange={(e) => updateProfile({ preferredLanguage: e.target.value })}
              className="vs-input w-full px-3 py-2 text-xs"
            >
              {['English', 'Hindi', 'Marathi', 'Gujarati', 'Tamil', 'Kannada'].map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-charcoal">Owner Name</label>
            <input
              type="text"
              value={state.profile.ownerName}
              onChange={(e) => updateProfile({ ownerName: e.target.value })}
              className="vs-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-charcoal">
              Owner Weekly Hours Available
            </label>
            <input
              type="number"
              min={8}
              max={80}
              value={state.profile.ownerWeeklyHoursAvailable}
              onChange={(e) =>
                updateProfile({ ownerWeeklyHoursAvailable: Math.max(8, Number(e.target.value) || 8) })
              }
              className="vs-input w-full px-3 py-2 text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block font-medium text-charcoal">Primary Owner Priority</label>
            <select
              value={state.profile.primaryPriority}
              onChange={(e) =>
                updateProfile({ primaryPriority: e.target.value as OwnerPriority })
              }
              className="vs-input w-full px-3 py-2 text-xs"
            >
              {priorities.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-medium text-charcoal">Secondary Priority</label>
            <select
              value={state.profile.secondaryPriority}
              onChange={(e) =>
                updateProfile({ secondaryPriority: e.target.value as OwnerPriority })
              }
              className="vs-input w-full px-3 py-2 text-xs"
            >
              {priorities.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="vs-surface-tinted flex items-center justify-between gap-3 p-3">
          <div>
            <p className="font-semibold text-charcoal">Zero-Employee / Solo Maker Mode</p>
            <p className="text-[11px] text-charcoal/75">
              Simulate running the studio completely solo ({metricsCapacity}% current capacity utilisation)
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
            {state.profile.zeroEmployeeMode ? 'Solo Mode Active' : 'Team Mode Active'}
          </button>
        </div>

        <div className="vs-surface p-3 space-y-2">
          <p className="font-semibold text-charcoal">Integration & Environment Status</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              {authenticatedOwner && backendReachable ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-peacock shrink-0" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5 text-terracotta shrink-0" />
              )}
              <span>Backend: {state.profile.integrations.backendMode}</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-3.5 w-3.5 text-terracotta shrink-0" />
              <span>AI Layer: {state.profile.integrations.geminiMode}</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-3.5 w-3.5 text-terracotta shrink-0" />
              <span>WhatsApp: {state.profile.integrations.whatsappMode}</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-peacock shrink-0" />
              <span>Paytm: {state.profile.integrations.paytmMode}</span>
            </div>
          </div>
        </div>

        {saveMessage && <p className="text-[11px] font-medium text-peacock">{saveMessage}</p>}
        {saveError && <p className="text-[11px] font-medium text-terracotta">{saveError}</p>}

        <div className="flex items-center justify-between border-t border-sand pt-3">
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              onClose();
            }}
            className="vs-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Dataset
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="vs-btn-secondary px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              disabled={savingProfile}
              onClick={handleSaveProfile}
              className="vs-btn-primary px-4 py-1.5 text-xs font-medium cursor-pointer"
            >
              {savingProfile
                ? 'Saving...'
                : authenticatedOwner
                  ? 'Save Profile to Backend'
                  : 'Save Locally'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state, metrics } = useBusiness();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const location = useLocation();

  const attentionBadge = metrics.pendingDecisionsCount + metrics.pendingWhatsAppDraftsCount;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-ivory border-r border-sand">
      {/* Brand identity */}
      <div className="border-b border-sand px-4 py-4">
        <div className="flex items-center gap-2.5">
          <BrandLogoMark />
          <div className="min-w-0">
            <div className="text-sm font-bold tracking-tight text-charcoal">
              Vyapar Saathi AI
            </div>
            <div className="text-[10px] leading-tight text-charcoal/70">
              Your business, understood.
            </div>
          </div>
        </div>

        {/* Business profile switcher / identity area */}
        <div className="relative mt-3">
          <button
            type="button"
            onClick={() => setSwitcherOpen((p) => !p)}
            className="flex w-full items-center justify-between gap-2 rounded-md border border-sand bg-sand/30 px-2.5 py-2 text-left transition-colors hover:bg-sand/45 cursor-pointer"
          >
            <div className="flex min-w-0 items-center gap-2">
              <Building2 className="h-4 w-4 shrink-0 text-peacock" />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-charcoal">
                  {state.profile.businessName}
                </div>
                <div className="truncate text-[10px] text-charcoal/70">
                  {state.profile.category}
                </div>
              </div>
            </div>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-charcoal/70" />
          </button>

          {switcherOpen && (
            <div className="vs-surface absolute left-0 right-0 mt-1 p-2.5 text-xs shadow-md z-30">
              <div className="font-semibold text-charcoal">{state.profile.businessName}</div>
              <div className="mt-0.5 text-[11px] text-charcoal/75">
                {state.profile.location} • {state.profile.businessMode}
              </div>
              <div className="mt-2 border-t border-sand pt-2 text-[11px] text-charcoal/70">
                Single owner account active. Multi-business switching arrives with Spring Boot auth.
              </div>
              <button
                type="button"
                onClick={() => {
                  setSwitcherOpen(false);
                  setSettingsOpen(true);
                }}
                className="mt-2 w-full rounded border border-peacock bg-peacock/10 px-2 py-1 text-[11px] font-medium text-peacock hover:bg-peacock/15 cursor-pointer"
              >
                Edit Business Profile
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Primary 9 Navigation Destinations */}
      <nav aria-label="Primary Navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isAiRoute = item.path === '/vyapar-saathi-ai';
          const isActive =
            item.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.path);

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileNavOpen(false)}
              className={`flex items-center justify-between gap-2 rounded-md px-3 py-2 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-peacock text-ivory'
                  : 'text-charcoal hover:bg-sand/40'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-ivory' : isAiRoute ? 'text-terracotta' : 'text-peacock'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {isAiRoute && attentionBadge > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                    isActive ? 'bg-ivory/20 text-ivory' : 'bg-terracotta text-ivory'
                  }`}
                >
                  {attentionBadge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Profile & Settings Area */}
      <div className="border-t border-sand p-3">
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="flex w-full items-center justify-between gap-2 rounded-md border border-sand bg-sand/25 px-3 py-2 text-left hover:bg-sand/45 transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-charcoal">
              {state.profile.ownerName}
            </div>
            <div className="truncate text-[10px] text-charcoal/70">
              {state.profile.ownerRole} • Settings
            </div>
          </div>
          <Settings className="h-4 w-4 shrink-0 text-peacock" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory text-charcoal flex">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Menu Trigger */}
      <button
        type="button"
        onClick={() => setMobileNavOpen(true)}
        aria-label="Open navigation menu"
        className="fixed left-3 top-3.5 z-30 rounded-md border border-sand bg-ivory p-2 text-peacock shadow-xs lg:hidden cursor-pointer"
      >
        <Menu className="h-4 w-4" />
      </button>

      {/* Mobile / Tablet Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-charcoal/45"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-50 h-full w-68 max-w-[85vw]">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3.5 z-10 rounded border border-sand bg-ivory p-1 text-charcoal cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1">{children}</main>
      </div>

      <ProfileSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        metricsCapacity={metrics.capacityUtilizationPct}
      />
    </div>
  );
}
