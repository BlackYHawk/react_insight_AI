<!--
Sync Impact Report
==================

Version change: 1.0.0 → 1.0.1 (Package Management Update)

Modified sections:
- Technical Standards: Added Package Management subsection specifying Yarn

Added sections:
- Package Management (Yarn requirement) in Technical Standards

Removed sections:
- None

Templates requiring updates:
✅ .specify/templates/plan-template.md - No changes needed (no npm-specific references)
✅ .specify/templates/spec-template.md - No changes needed (self-contained template)
✅ .specify/templates/tasks-template.md - No changes needed (self-contained template)
✅ .specify/templates/checklist-template.md - No changes needed (self-contained template)

Follow-up TODOs:
- Update any npm-specific documentation in project README.md (if exists)
- Update CI/CD pipelines to use yarn instead of npm commands
- Update developer onboarding materials to reference yarn commands
-->

# React Native Time Management App Constitution

## Core Principles

### I. React Native First
All development MUST use React Native framework for cross-platform mobile applications. Platform-specific optimizations allowed only when necessary for performance-critical features. Single codebase principle: iOS and Android share 95%+ code, platform divergence requires justification and documented in architecture decisions.

**Rationale**: Ensures maximum code reuse, consistent UX across platforms, and leverages React Native's mature ecosystem for rapid development of personal productivity applications.

### II. Minimalist Design (极简风格)
User interface MUST be clean, uncluttered, and focused on essential time management functions. Every screen element MUST justify its existence through user value. Follow "do less, better" philosophy: reduce cognitive load through whitespace, clear typography, and intuitive navigation. Remove features that don't directly support time management goals.

**Rationale**: Minimalist design reduces user friction, improves focus, and aligns with time management principles of eliminating distractions and streamlining workflows.

### III. Unified Markdown Documentation
All project documentation, specifications, plans, and user guides MUST use Markdown format (.md). Documentation structure MUST follow .specify/ convention with clear hierarchy. Code comments MAY use JSDoc/TSDoc, but project docs remain markdown-first.

**Rationale**: Markdown provides version-controlled, readable documentation that scales with the project. Ensures consistency across team members and tools, supporting the time management focus through well-organized information architecture.

### IV. Time-Centric Architecture
Application architecture MUST be organized around time-based entities and workflows. Core data models (tasks, schedules, time blocks) MUST reflect temporal relationships. Features MUST support time-aware operations: scheduling, tracking, reporting, and analytics. Offline-first design: time management works without network connectivity.

**Rationale**: Time is the fundamental domain object; architecture must reflect this to enable intuitive time management workflows and robust offline functionality for productivity on-the-go.

### V. Test-Driven Development (NON-NEGOTIABLE)
Test-Driven Development is mandatory: Tests written → Approved → Tests fail → Then implement. Red-Green-Refactor cycle strictly enforced. Test coverage MUST exceed 80% for core time management features. Integration tests REQUIRED for data persistence and synchronization workflows.

**Rationale**: TDD ensures reliability of time management features where data integrity is critical. Tests prevent regressions in time tracking and scheduling logic, maintaining user trust in productivity workflows.

## Technical Standards

**Framework Requirements**:
- React Native (latest stable version) with TypeScript for type safety
- State management: Redux Toolkit or Zustand for predictable state updates
- Navigation: React Navigation v6 for consistent mobile navigation patterns
- Data persistence: AsyncStorage for local data, SQLite for structured data
- Time handling: date-fns or Day.js for robust temporal operations

**UI/UX Standards**:
- Design system: Consistent spacing (8px grid), typography scale, and color palette
- Component library: Reusable components for forms, lists, and time visualizations
- Accessibility: WCAG 2.1 AA compliance for inclusive time management tools
- Performance: 60fps animations, <100ms interaction responses, optimized bundle size <50MB

**Package Management**:
- Yarn MUST be used for all dependency management (install, update, remove)
- Yarn workspaces preferred for monorepo structures
- Lock file (yarn.lock) MUST be committed to version control
- No npm commands allowed in documentation or CI/CD pipelines

**Code Quality**:
- ESLint + Prettier for consistent code formatting
- TypeScript strict mode enabled
- Maximum component size: 200 lines, maximum function length: 50 lines
- No inline styles: Use StyleSheet or styled-components for maintainability

## Development Workflow

**Documentation-First Approach**:
1. Feature specification written before implementation
2. User stories defined with acceptance criteria
3. Technical plan documented with architecture decisions
4. Tasks broken down with clear dependencies

**Independent Testing Philosophy**:
- Each user story MUST be independently testable and deliverable
- Tests written before code (TDD methodology)
- Integration tests for cross-component interactions
- Manual testing on both iOS and Android devices before merge

**Quality Gates**:
- All CI/CD checks MUST pass (linting, testing, type checking)
- Code review required for all PRs (minimum 1 reviewer)
- Performance benchmarks met before production releases
- Documentation updated with each feature addition

**Commit Standards**:
- Conventional Commits format: feat:, fix:, docs:, refactor:, test:
- Atomic commits: One logical change per commit
- Descriptive messages: Clear summary + detailed body explaining "why"

## Governance

This constitution supersedes all other development practices unless explicitly overridden with documented justification. All project decisions MUST align with the five core principles.

**Amendment Procedure**:
1. Proposed changes documented in a feature branch
2. Impact analysis: How changes affect existing code, tests, and documentation
3. Team review: All members must acknowledge or object with rationale
4. Version bump decision: MAJOR for principle changes, MINOR for additions, PATCH for clarifications
5. Migration plan: If breaking changes, provide clear upgrade path
6. Constitution update: Version incremented and last amended date updated

**Compliance Verification**:
- All pull requests MUST verify alignment with constitution principles
- Architecture Decision Records (ADRs) required for principle deviations
- Regular reviews: Constitution checked against project evolution quarterly
- New team members MUST review constitution as part of onboarding

**Versioning Policy**:
- MAJOR: Backward incompatible governance changes or principle redefinitions
- MINOR: New principles, sections, or materially expanded guidance
- PATCH: Clarifications, wording improvements, non-semantic refinements

**Version**: 1.0.1 | **Ratified**: 2025-12-27 | **Last Amended**: 2025-12-27
