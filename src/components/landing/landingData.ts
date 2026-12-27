export type TaskColumn = "todo" | "in_progress" | "done";
export type TaskHealth = "on_track" | "at_risk" | "blocked";
export type TaskPriority = "Urgent" | "High" | "Medium" | "Low";

export interface DemoTask {
  id: string;
  title: string;
  column: TaskColumn;
  health: TaskHealth;
  priority: TaskPriority;
  assignee: string;
  initials: string;
  avatarColor: string;
  dueLabel: string;
  dayOfMonth: number;
  startWeek: number; // 0..5
  durationWeeks: number; // 1..4
  milestone?: string;
}

export const INITIAL_DEMO_TASKS: DemoTask[] = [
  {
    id: "PLZ-104",
    title: "Biometric login QA pass",
    column: "in_progress",
    health: "blocked",
    priority: "Urgent",
    assignee: "Maya Chen",
    initials: "MC",
    avatarColor: "bg-indigo-600",
    dueLabel: "Jul 14",
    dayOfMonth: 14,
    startWeek: 0.6,
    durationWeeks: 1.9,
    milestone: "Beta Freeze",
  },
  {
    id: "PLZ-108",
    title: "Offline sync retry queue",
    column: "in_progress",
    health: "at_risk",
    priority: "High",
    assignee: "Liam Ortiz",
    initials: "LO",
    avatarColor: "bg-slate-800",
    dueLabel: "Jul 17",
    dayOfMonth: 17,
    startWeek: 1.2,
    durationWeeks: 2.1,
    milestone: "Beta Freeze",
  },
  {
    id: "PLZ-112",
    title: "App Store preview assets",
    column: "todo",
    health: "on_track",
    priority: "Medium",
    assignee: "Priya Nair",
    initials: "PN",
    avatarColor: "bg-emerald-600",
    dueLabel: "Jul 21",
    dayOfMonth: 21,
    startWeek: 2.3,
    durationWeeks: 1.7,
    milestone: "Launch Ready",
  },
  {
    id: "PLZ-115",
    title: "Push notification copy",
    column: "todo",
    health: "at_risk",
    priority: "Medium",
    assignee: "Noah Kim",
    initials: "NK",
    avatarColor: "bg-amber-600",
    dueLabel: "Jul 19",
    dayOfMonth: 19,
    startWeek: 1.8,
    durationWeeks: 1.4,
    milestone: "Beta Freeze",
  },
  {
    id: "PLZ-118",
    title: "Onboarding v2 telemetry",
    column: "done",
    health: "on_track",
    priority: "High",
    assignee: "Maya Chen",
    initials: "MC",
    avatarColor: "bg-indigo-600",
    dueLabel: "Jul 10",
    dayOfMonth: 10,
    startWeek: 0.2,
    durationWeeks: 1.5,
    milestone: "Alpha Gate",
  },
  {
    id: "PLZ-121",
    title: "TestFlight release notes",
    column: "done",
    health: "on_track",
    priority: "Low",
    assignee: "Priya Nair",
    initials: "PN",
    avatarColor: "bg-emerald-600",
    dueLabel: "Jul 12",
    dayOfMonth: 12,
    startWeek: 0.5,
    durationWeeks: 1.2,
    milestone: "Alpha Gate",
  },
];

export const HEALTH_META: Record<
  TaskHealth,
  { label: string; className: string; dot: string; bar: string }
> = {
  on_track: {
    label: "On Track",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
  },
  at_risk: {
    label: "At Risk",
    className: "bg-amber-50 text-amber-700 border-amber-200/80",
    dot: "bg-amber-500",
    bar: "bg-amber-500",
  },
  blocked: {
    label: "Blocked",
    className: "bg-rose-50 text-rose-700 border-rose-200/80",
    dot: "bg-rose-500",
    bar: "bg-rose-500",
  },
};

export interface HeroAiPrompt {
  id: string;
  label: string;
  response: string;
  evidence: string;
  actionLabel: string;
  appliedSummary: string;
  creditCost: string;
  effect:
    | { type: "unblock"; taskId: string }
    | { type: "start"; taskId: string }
    | { type: "shift_due"; taskId: string; newDue: string; newDay: number; newStart: number };
}

export const HERO_AI_PROMPTS: HeroAiPrompt[] = [
  {
    id: "unblock",
    label: "Unblock biometric QA",
    response:
      "PLZ-104 is blocking Beta Freeze. The iOS sandbox cert issue cleared—assigning a clean verification run moves it back to On Track.",
    evidence: "Evidence: 1 blocked dependency · Due Jul 14",
    actionLabel: "Approve & Apply",
    appliedSummary: "PLZ-104 updated to On Track",
    creditCost: "1 credit",
    effect: { type: "unblock", taskId: "PLZ-104" },
  },
  {
    id: "assets",
    label: "Start launch assets",
    response:
      "Priya has capacity after closing PLZ-121. Moving App Store preview assets into In Progress keeps Launch Ready on schedule.",
    evidence: "Evidence: PLZ-121 done · 2-day buffer",
    actionLabel: "Approve & Apply",
    appliedSummary: "PLZ-112 moved to In Progress",
    creditCost: "1 credit",
    effect: { type: "start", taskId: "PLZ-112" },
  },
  {
    id: "shift",
    label: "Re-date copy review",
    response:
      "PLZ-115 overlaps with offline sync QA. Extending its due date to Jul 24 reduces weekend risk without moving launch day.",
    evidence: "Evidence: Finish-to-Start buffer +5 days",
    actionLabel: "Approve & Apply",
    appliedSummary: "PLZ-115 rescheduled to Jul 24",
    creditCost: "1 credit",
    effect: { type: "shift_due", taskId: "PLZ-115", newDue: "Jul 24", newDay: 24, newStart: 2.8 },
  },
];

export interface AiSandboxScenario {
  id: string;
  chip: string;
  creditCost: string;
  tag: string;
  headline: string;
  summary: string;
  evidence: string[];
  actions: { id: string; label: string; scope: string }[];
  approvedText: string;
  dismissedText: string;
}

export const AI_SANDBOX_SCENARIOS: AiSandboxScenario[] = [
  {
    id: "plan",
    chip: "Plan my new project",
    creditCost: "3 credits",
    tag: "Proposal · Draft Plan",
    headline: "Q3 Mobile App Launch — 3 milestones, 12 tasks",
    summary:
      "I structured your launch brief into phased milestones with Finish-to-Start dependencies and balanced assignee ownership across engineering and design.",
    evidence: [
      "Alpha Gate (Jul 12): Telemetry & TestFlight checklist locked before QA.",
      "Beta Freeze (Jul 20): Auth QA, offline sync retry, and push copy linked in sequence.",
      "Launch Ready (Jul 29): Store screenshots, rollout flag, and release sign-off.",
    ],
    actions: [
      { id: "a1", label: "Create 3 milestones with target dates", scope: "Milestones" },
      { id: "a2", label: "Generate 12 scoped tasks with owners", scope: "Tasks" },
      { id: "a3", label: "Link 5 Finish-to-Start dependencies", scope: "Dependencies" },
    ],
    approvedText: "Draft plan approved — 3 milestones and 12 tasks queued with version checks.",
    dismissedText: "Proposal dismissed — no projects or tasks were modified.",
  },
  {
    id: "risks",
    chip: "Identify project risks",
    creditCost: "2 credits",
    tag: "Evidence · Risk Scan",
    headline: "2 schedule risks detected before Beta Freeze",
    summary:
      "Cross-checking open tasks, dependency chains, and local due dates flags a blocked critical-path item and an overlapping QA window.",
    evidence: [
      "High · PLZ-104 (Biometric login QA) is Blocked with 2 dependent tasks inside Beta Freeze.",
      "Medium · PLZ-108 (Offline sync) has 0 days of buffer before the Jul 17 code cutoff.",
      "No unlinked overdue milestones found across the rest of the workspace.",
    ],
    actions: [
      { id: "r1", label: "Flag PLZ-104 as priority escalation", scope: "Task status" },
      { id: "r2", label: "Add 2-day buffer note to Beta Freeze", scope: "Milestone" },
    ],
    approvedText: "Risk mitigations applied — escalation badge added and milestone note saved.",
    dismissedText: "Risk review dismissed — existing task priorities stay unchanged.",
  },
  {
    id: "workload",
    chip: "Analyse my team’s workload",
    creditCost: "1 credit",
    tag: "Evidence · Capacity",
    headline: "Maya Chen is carrying 42% of active high-priority work",
    summary:
      "Based on assigned open tasks in the current sprint (capacity hours are not assumed where unset), redistributing one review item evens the load.",
    evidence: [
      "Maya Chen: 4 open tasks (2 High/Urgent) due in the next 6 days.",
      "Liam Ortiz: 3 open tasks (1 High) focused on offline sync.",
      "Priya Nair: 1 open task after completing PLZ-121 ahead of schedule.",
    ],
    actions: [
      { id: "w1", label: "Reassign PLZ-115 copy review to Priya Nair", scope: "Assignee" },
      { id: "w2", label: "Post workload summary comment in sprint", scope: "Discussion" },
    ],
    approvedText: "Rebalance approved — PLZ-115 reassigned to Priya Nair with activity log entry.",
    dismissedText: "Workload suggestion dismissed — all assignees kept as-is.",
  },
  {
    id: "next",
    chip: "What should I work on next?",
    creditCost: "1 credit",
    tag: "Focus · Next Move",
    headline: "Start with PLZ-104, then clear PLZ-108 review",
    summary:
      "Ranked by dependency impact, blocked state, and earliest local due date so clearing one item unlocks the rest of the team.",
    evidence: [
      "1. PLZ-104 (Blocked · Jul 14) — unblocks 2 downstream Beta Freeze tasks.",
      "2. PLZ-108 (At Risk · Jul 17) — needs retry-queue test sign-off before Friday.",
      "3. PLZ-112 (On Track · Jul 21) — safe to hold until design copy arrives.",
    ],
    actions: [
      { id: "n1", label: "Pin PLZ-104 to top of My Tasks", scope: "Priority" },
      { id: "n2", label: "Set reminder 24h before Jul 17 cutoff", scope: "Reminder" },
    ],
    approvedText: "Focus queue updated — PLZ-104 pinned and reminder scheduled.",
    dismissedText: "Queue unchanged — you can pick any task from your board.",
  },
  {
    id: "report",
    chip: "Generate a weekly project report",
    creditCost: "2 credits",
    tag: "Summary · Weekly Digest",
    headline: "Weekly Update: 67% complete · 2 items need attention",
    summary:
      "Compiled from completed task timestamps, milestone roll-ups, and recorded activity events—missing historical baselines are left blank rather than guessed.",
    evidence: [
      "Completed this week: 4 tasks (including PLZ-118 telemetry & PLZ-121 release notes).",
      "Active blockers: PLZ-104 awaiting iOS device check.",
      "Next milestone: Beta Freeze — Jul 20 (6 days remaining).",
    ],
    actions: [
      { id: "p1", label: "Save draft to Reports & History", scope: "Report" },
      { id: "p2", label: "Prepare CSV / PDF export package", scope: "Export" },
    ],
    approvedText: "Weekly report saved — ready for CSV or local PDF export.",
    dismissedText: "Draft discarded — nothing was published to your workspace.",
  },
];

export const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "Idea",
    tag: "Brief",
    desc: "Capture raw goals, constraints, and launch scope in a structured project brief—no messy docs scattered across tabs.",
  },
  {
    num: "02",
    title: "Plan",
    tag: "Milestones",
    desc: "Turn the brief into phased milestones and Finish-to-Start dependencies. Planz validates cycles before anything locks in.",
  },
  {
    num: "03",
    title: "Organize",
    tag: "Boards",
    desc: "Group work on interactive Kanban boards, assign owners, attach private files, and align due dates in local calendar time.",
  },
  {
    num: "04",
    title: "Execute",
    tag: "Check-ins",
    desc: "Move tasks across columns with version-checked updates, threaded discussions, and automatic activity history.",
  },
  {
    num: "05",
    title: "Monitor",
    tag: "Risk signals",
    desc: "Let Planz AI surface blocked chains, overdue risks, and workload imbalances—backed by real evidence, never guesswork.",
  },
  {
    num: "06",
    title: "Deliver",
    tag: "Ship",
    desc: "Close milestones cleanly, track completion trends from true timestamps, and export crisp CSV or PDF status reports.",
  },
];

export const FAQ_ITEMS = [
  {
    q: "Does Planz AI ever change my projects without asking?",
    a: "Never. Every consequential AI suggestion—creating milestones, reassigning owners, or shifting deadlines—appears as a scoped proposal with supporting evidence. Nothing changes until you click Approve.",
  },
  {
    q: "How is my workspace data kept private?",
    a: "Execution workspaces enforce strict membership and role-based access controls, private file storage with authorized downloads, and separate isolation between team projects and your private strategy context.",
  },
  {
    q: "How fast can we set up a team workspace?",
    a: "Under two minutes. Create a free account, launch your first project with a brief or template, and invite collaborators via secure, seven-day expiring email links with owner, admin, or member roles.",
  },
  {
    q: "How do AI credits work?",
    a: "New accounts receive 100 one-time welcome credits plus 5 free daily credits. Planz always spends daily credits first, then monthly, welcome, and top-up credits—so routine checks rarely dip into your balance.",
  },
  {
    q: "Can we activate Pro while online billing is in early access?",
    a: "Yes. You can start free right away, join the Pro waitlist, or activate Pro with an early-access coupon code inside your account. Viewing boards, timelines, and reports never consumes AI credits.",
  },
];
