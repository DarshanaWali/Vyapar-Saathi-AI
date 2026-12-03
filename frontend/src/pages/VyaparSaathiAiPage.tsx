import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Clock, Send, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { PageHeader } from '../components/layout/AppShell';
import {
  DataOriginBanner,
  Panel,
  PanelHeader,
  SectionTabs,
  StatusBadge,
  TabItem,
} from '../components/ui/Primitives';
import { AiQueryResponse, answerVyaparSaathiQuery } from '../utils/aiEngine';
import { DecisionStatus } from '../types/business';
import { formatDateShort, formatINR } from '../utils/formatters';

type AiTab = 'ask' | 'insights' | 'action-plans' | 'alerts';

interface ChatTurn {
  id: string;
  question: string;
  response: AiQueryResponse;
}

const SUGGESTED_QUESTIONS = [
  'Can I accept 15 more orders this week?',
  'Which jewellery products have the highest profit margin?',
  'Which materials should I reorder?',
  'Which customers have outstanding payments?',
  'Is running a discount campaign profitable right now?',
];

export function VyaparSaathiAiPage() {
  const { state, metrics, updateDecisionStatus } = useBusiness();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AiTab>('ask');
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<ChatTurn[]>(() => [
    {
      id: 'init-1',
      question: 'Can I accept 15 more orders this week?',
      response: answerVyaparSaathiQuery('Can I accept 15 more orders this week?', state),
    },
  ]);

  const pendingDecisions = state.decisions.filter((d) => d.status === 'Pending');

  const tabs: TabItem<AiTab>[] = [
    { id: 'ask', label: 'Ask Vyapar Saathi' },
    { id: 'insights', label: 'Business Insights', count: state.insights.length },
    { id: 'action-plans', label: 'Recommendations & Action Plans' },
    { id: 'alerts', label: 'Alerts & Overlooked Decisions', count: pendingDecisions.length },
  ];

  const handleAsk = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;
    const response = answerVyaparSaathiQuery(trimmed, state);
    setHistory((prev) => [
      { id: String(Date.now()), question: trimmed, response },
      ...prev,
    ]);
    setInput('');
  };

  return (
    <div>
      <PageHeader
        title="Vyapar Saathi AI"
        description="Owner-aware decision intelligence grounded in your real cash, capacity, stock, and deadlines"
        primaryAction={
          <button
            type="button"
            onClick={() => setActiveTab('alerts')}
            className="vs-btn-primary inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Pending Decisions ({pendingDecisions.length})
          </button>
        }
      />

      <div className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
        <DataOriginBanner
          mode="simulated-ai"
          detail="Responses compute live from your current shared portal state. Phase 2 connects Java Spring Boot decision rules + Google Gemini API."
        />

        <SectionTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {activeTab === 'ask' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Panel className="lg:col-span-4 h-fit">
              <PanelHeader
                title="Owner Context Active"
                subtitle="Every AI answer weighs these constraints"
              />
              <div className="p-4 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-charcoal/75">Primary Priority</span>
                  <strong className="text-peacock">{state.profile.primaryPriority}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal/75">Secondary Priority</span>
                  <strong>{state.profile.secondaryPriority}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal/75">Weekly Capacity</span>
                  <strong className="tabular-nums">
                    {metrics.committedHours}/{metrics.totalWeeklyCapacityHours} hrs ({metrics.capacityUtilizationPct}%)
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-charcoal/75">Available Cash</span>
                  <strong className="tabular-nums">{formatINR(metrics.availableCash)}</strong>
                </div>
                <div className="border-t border-sand pt-3">
                  <div className="mb-2 font-semibold text-charcoal">Try Asking:</div>
                  <div className="space-y-1.5">
                    {SUGGESTED_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleAsk(q)}
                        className="w-full rounded border border-sand bg-sand/20 px-2.5 py-2 text-left text-[11px] font-medium text-charcoal hover:bg-sand/40 cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Panel>

            <div className="space-y-4 lg:col-span-8">
              <Panel className="p-4">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAsk(input);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    placeholder="Ask about capacity, margins, reorders, customer dues, or campaign profitability..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="vs-input flex-1 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="vs-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Ask
                  </button>
                </form>
              </Panel>

              {history.map((turn) => (
                <Panel key={turn.id} className="p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2 border-b border-sand pb-2">
                    <span className="font-semibold text-peacock">Q: {turn.question}</span>
                    <StatusBadge tone="terracotta">
                      <Sparkles className="h-3 w-3" /> Owner-Aware Analysis
                    </StatusBadge>
                  </div>
                  <div className="text-sm font-semibold text-charcoal">
                    {turn.response.headline}
                  </div>
                  <p className="leading-relaxed text-charcoal/85">{turn.response.answer}</p>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded border border-sand bg-sand/20 p-2.5">
                      <div className="mb-1 text-[11px] font-semibold text-charcoal">
                        Constraints Checked
                      </div>
                      <ul className="space-y-1 text-[11px] text-charcoal/80 list-disc pl-4">
                        {turn.response.constraintsChecked.map((c, idx) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded border border-sand p-2.5">
                      <div className="mb-1 text-[11px] font-semibold text-charcoal">
                        Supporting Business Data
                      </div>
                      <ul className="space-y-1 text-[11px] text-charcoal/80 list-disc pl-4">
                        {turn.response.supportingFacts.map((f, idx) => (
                          <li key={idx}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-peacock/40 bg-peacock/5 px-3 py-2">
                    <span>
                      <strong className="text-peacock">Recommended Next Step:</strong>{' '}
                      {turn.response.recommendedAction}
                    </span>
                    {turn.response.linkedRoute && (
                      <button
                        type="button"
                        onClick={() => navigate(turn.response.linkedRoute!)}
                        className="shrink-0 font-semibold text-peacock hover:underline cursor-pointer"
                      >
                        {turn.response.linkedLabel ?? 'Open Portal'} →
                      </button>
                    )}
                  </div>
                </Panel>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {state.insights.map((ins) => (
              <Panel key={ins.id} className="p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="terracotta">{ins.category}</StatusBadge>
                  <span className="text-[10px] text-peacock font-medium">
                    {ins.ownerConstraintTag}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-charcoal">{ins.title}</h3>
                <p className="text-charcoal/85">
                  <strong>What happened:</strong> {ins.whatHappened}
                </p>
                <p className="text-charcoal/85">
                  <strong>Why it matters:</strong> {ins.whyItMatters}
                </p>
                <p className="text-[11px] text-charcoal/75">
                  <strong>Supporting data:</strong> {ins.supportingInfo}
                </p>
                <div className="rounded border border-sand bg-sand/25 p-2.5 text-[11px]">
                  <strong>Suggested next step:</strong> {ins.suggestedNextStep}
                </div>
                <button
                  type="button"
                  onClick={() => navigate(ins.linkedRoute)}
                  className="text-[11px] font-semibold text-peacock hover:underline cursor-pointer"
                >
                  Open Related Workspace →
                </button>
              </Panel>
            ))}
          </div>
        )}

        {activeTab === 'action-plans' && (
          <Panel>
            <PanelHeader
              title="Owner-Aware Recommendations & Action Plans"
              subtitle="Balances revenue, net profit, liquid cash, owner hours, material availability, and priorities"
            />
            <div className="divide-y divide-sand text-xs">
              <div className="p-4 space-y-1.5">
                <div className="flex items-center gap-2">
                  <StatusBadge tone="peacock">Priority 1 • Cash & Deadlines</StatusBadge>
                  <span className="font-semibold text-charcoal">
                    Protect 06 Dec Custom Order Delivery & Cash Reserve
                  </span>
                </div>
                <p className="text-charcoal/80">
                  Collect Meera Patel’s ₹2,850 overdue balance first, then approve PO-401 (₹825) and PO-402 (₹2,140) so custom charms and seed beads arrive in time without dipping below your {formatINR(state.profile.cashReserveTarget)} reserve target.
                </p>
              </div>
              <div className="p-4 space-y-1.5">
                <div className="flex items-center gap-2">
                  <StatusBadge tone="sand">Priority 2 • Workload Guard</StatusBadge>
                  <span className="font-semibold text-charcoal">
                    Cap Custom Charm Intake; Route Demand to Ready Stock
                  </span>
                </div>
                <p className="text-charcoal/80">
                  Studio capacity is {metrics.capacityUtilizationPct}% utilised ({metrics.committedHours}/{metrics.totalWeeklyCapacityHours} hrs). Keep new custom orders scheduled after 09 Dec and promote 24 ready-stock Boho Clay Jhumkas + 9 Gift Sets.
                </p>
              </div>
              <div className="p-4 space-y-1.5">
                <div className="flex items-center gap-2">
                  <StatusBadge tone="outline">Priority 3 • Pre-Year-End Exhibition</StatusBadge>
                  <span className="font-semibold text-charcoal">
                    Apply to Koregaon Park Winter Fair (Cutoff 07 Dec)
                  </span>
                </div>
                <p className="text-charcoal/80">
                  91% fit score with ₹3,800 stall fee; converts slow-moving ready stock into immediate UPI/Cash/Paytm stall revenue without customisation overhead.
                </p>
              </div>
            </div>
          </Panel>
        )}

        {activeTab === 'alerts' && (
          <Panel>
            <PanelHeader
              title="Overlooked Decisions & Reminders"
              subtitle="Track unresolved operational, supplier, customer, and exhibition decisions"
            />
            <div className="divide-y divide-sand">
              {state.decisions.map((dec) => (
                <div key={dec.id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge tone={dec.urgency === 'High' ? 'terracotta' : 'sand'}>
                        {dec.category}
                      </StatusBadge>
                      <StatusBadge
                        tone={
                          dec.status === 'Approved' || dec.status === 'Resolved'
                            ? 'peacock'
                            : dec.status === 'Pending'
                              ? 'outline'
                              : 'sand'
                        }
                      >
                        Status: {dec.status}
                      </StatusBadge>
                      <span className="inline-flex items-center gap-1 text-[11px] text-charcoal/70">
                        <Clock className="h-3 w-3" /> Deadline {formatDateShort(dec.deadline)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(dec.linkedRoute)}
                      className="text-[11px] font-semibold text-peacock hover:underline cursor-pointer"
                    >
                      Open Linked Module →
                    </button>
                  </div>

                  <h3 className="text-sm font-semibold text-charcoal">{dec.title}</h3>
                  <div className="grid grid-cols-1 gap-2 md:grid-cols-3 text-[11px]">
                    <div className="rounded border border-sand p-2.5">
                      <strong className="block text-charcoal">Why It Matters</strong>
                      <span className="text-charcoal/80">{dec.whyItMatters}</span>
                    </div>
                    <div className="rounded border border-sand p-2.5">
                      <strong className="block text-charcoal">Supporting Info</strong>
                      <span className="text-charcoal/80">{dec.supportingInfo}</span>
                    </div>
                    <div className="rounded border border-terracotta/50 bg-terracotta/10 p-2.5">
                      <strong className="block text-charcoal">Consequences of Delay</strong>
                      <span className="text-charcoal/85">{dec.consequencesOfDelay}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <span className="text-charcoal/70">Options:</span>
                      {dec.options.map((opt) => (
                        <StatusBadge key={opt} tone="outline">
                          {opt}
                        </StatusBadge>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(['Approved', 'Resolved', 'Postponed', 'Rejected'] as DecisionStatus[]).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updateDecisionStatus(dec.id, st)}
                            className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                              dec.status === st
                                ? 'bg-peacock text-ivory border-peacock'
                                : 'bg-ivory text-charcoal border-sand hover:bg-sand/30'
                            }`}
                          >
                            {st === 'Approved' && <Check className="h-3 w-3" />}
                            {st === 'Rejected' && <X className="h-3 w-3" />}
                            {st}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
}
