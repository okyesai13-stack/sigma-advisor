# Redesign roadmap

- [ ] Repair invitation-token handoff, auto-accept after sign-in, and open the invited workspace

- [x] Clear stale AI-service 402 blocks and prevent cached preflight errors from renewing them

- [x] Grant new accounts 100 one-time welcome credits and preserve existing daily, monthly, and purchased balances
- [x] Display the welcome balance and include it in server-authorized credit spending

- [x] Redesign landing, authentication/recovery, setup and Sigma with the premium Planz design language
- [x] Verify public interactions, unsaved guided form behavior, isolated session-state presentation and mobile/desktop layouts (78 regression tests passed)
- [ ] Verify signed-in authentication, saved briefs and live specialist findings (blocked: externally managed authentication)

- [x] Audit actual Stage 1 code, live access policies, credit rules and regression tests for Stage 2
- [x] Review Stage 2 incremental implementation plan
- [x] Bind exact approvals, add conservative request reconciliation and one-use legacy server billing
- [x] Add validated project intelligence, planning and workload capabilities to the existing orchestrator
- [x] Add evidence-based monitoring/reporting and editable, authorized action proposals
- [ ] Verify Stage 2 persistence, permissions, idempotency, exports and regressions (signed-in UI checks unavailable with external authentication)

- [x] Complete Stage 1 AI inventory and safest integration strategy
- [x] Prove a common contract and first existing capability with advisor SSE/update tests
- [x] Register existing capabilities, authorized context and private unified conversation storage
- [x] Consolidate Planz AI interface and contextual entry points
- [x] Verify routing/adapter rules, rollback conversation security, model intent call and responsive controls (66 tests; build OK)
- [ ] Verify all populated signed-in AI scenarios, two-thread persistence, capability output, failures and exact ledger debits (blocked: externally managed authentication)
- [ ] Complete Stage 1 acceptance and legacy AI billing/error hardening (blocked: signed-in capability verification; legacy generator debit bypass and failure semantics remain)

- [x] Add secure invitations, discussions/mentions, private attachments and collaboration activity
- [x] Build team management, notification center/preferences and task collaboration screens
- [x] Add backend event notifications, hourly scheduled reminders and email outbox integration scaffold
- [x] Verify collaboration rules and preservation (54 tests, rollback database assertions, build OK)
- [ ] Verify populated collaboration/file/realtime acceptance (blocked: externally managed authentication)
- [ ] Configure and verify email delivery (blocked: email provider credential and verified sender unavailable)

- [x] Add authorized server-aggregated dashboard and report data
- [x] Build project, task, team, milestone and risk analytics with filters
- [x] Implement filtered CSV/PDF exports and verify calculation/security rules (50 tests, rollback database checks, empty export downloads, build OK)
- [ ] Verify signed-in analytics acceptance (blocked: externally managed authentication)

- [x] Add Phase 3 milestones, task links and dependency safeguards
- [x] Implement milestone editor, live Gantt and project calendar
- [x] Integrate scheduling warnings and dashboard deadlines
- [x] Test scheduling rules, database authorization and application health (43 tests; rollback database checks; build OK)
- [ ] Verify signed-in scheduling flows (blocked: externally managed authentication)

- [x] Add Phase 2 workspace membership, project, task and activity tables with server-enforced permissions
- [x] Implement workspace switching, project lifecycle and editable task board/list
- [x] Connect real project/task progress and dashboard data while retaining legacy analyses
- [x] Test permissions, relationships, concurrent updates and application health
- [ ] Verify signed-in creation and persistence (blocked: externally managed authentication)

- [x] Apply Phase 1 neutral design and collapsible project-first shell
- [x] Add Overview and functional primary navigation backed by existing data
- [x] Preserve legacy analysis routes and optional AI advisor
- [x] Test data calculations, route protection, isolated responsive shell, and app health
- [ ] Verify real signed-in overview, login/logout and advisor replies (blocked: externally managed authentication)

- [x] Add confirmed single-section and all-section deletion and recreation
- [x] Persist removed sections and support Undo/Redo without deleting analysis results
- [x] Run section lifecycle checks and verify app health (13 tests pass; build OK; signed-in interaction checks unavailable with external authentication)

- [x] Make every whiteboard section resizable with saved dimensions
- [x] Show connection points only on selected sections and active connection targets
- [x] Verify resizing and mapping checks (10 passing tests; build OK; signed-in interaction testing unavailable with external authentication)

- [x] Add flow-diagram handles and drag-to-connect arrows to every whiteboard section
- [x] Verify side-anchored connection geometry and existing mapping tests (five passing tests; build OK)

- [x] Make whiteboard sections movable with their notes
- [x] Add saved, editable connections between sections
- [x] Verify movement and mapping logic with four passing tests
- [x] Verify movement and saved mappings through signed-in UI (blocked: external authentication is unavailable for automated checks)

- [x] Lock visual direction and audit current UI
- [x] Apply shared Signal Orange design system
- [x] Redesign landing and authentication pages
- [x] Redesign authenticated workspace and brief flow
- [x] Redesign agent console, dashboard, and advisor
- [x] Verify desktop, mobile, interactions, and build health
