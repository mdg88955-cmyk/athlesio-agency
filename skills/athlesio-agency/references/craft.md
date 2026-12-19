# Engineering decisions

**Domain.** Start with a business event and trace the state transition. Name the actor, command, invariant, owner, rejection and observable result. Use one term for one concept. Example: reserving the last unit reduces available stock once. Repeating the same reservation cannot decrement it again. Distinguish reservation expiry from order cancellation.

**Architecture.** Follow one costly change through callers and storage. Find duplicated rules and split responsibilities. Compare a narrow change with moving one invariant behind a stable interface. Prefer the smaller change unless it leaves competing owners. Specify an interface, migration, rollback and a test at the boundary. Preserve the existing stack. Defer speculative layers.

**TDD.** For a behavior change, exercise one user-visible outcome through a public interface. Observe the expected failure, implement the smallest complete fix and rerun. Refactor while green. Repeat for interruption, concurrency and invalid inputs where relevant. Keep integration tests at real boundaries with synthetic data. Report unexecuted tests.

**Review.** Read changed paths and direct callers. Trace a credible failure, reproduce in an isolated fixture and verify a focused correction. Prioritize data loss, authorization, money, regressions and accessibility. Report severity, path and line, trigger, impact and check. Separate questions from confirmed issues. Give residual gaps when no findings remain.
