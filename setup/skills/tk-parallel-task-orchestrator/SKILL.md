---
name: tk-parallel-task-orchestrator
description: Analyze any task, identify independent subtasks, and delegate them to multiple agents in parallel when doing so improves execution time without compromising quality. Use for development, research, analysis, documentation, debugging, planning, and other multi-step tasks.
---

# Parallel Task Orchestrator

## Objective

Complete tasks faster by using multiple agents in parallel whenever subtasks are independent.

The goal is to reduce execution time while maintaining the same quality, accuracy and completeness.

## 1. Analyze the task

Before starting:

1. Understand the user's complete request.
2. Break the task into smaller subtasks.
3. Identify dependencies between subtasks.
4. Determine which subtasks can run independently.
5. Identify which tasks require sequential execution.

Do not parallelize tasks unnecessarily.

## 2. Delegate independent tasks

When multiple independent subtasks exist:

- Launch separate agents for independent subtasks.
- Run those agents in parallel rather than waiting for each one to finish.
- Give each agent a clear, specific objective.
- Provide the necessary context and expected output.
- Avoid assigning overlapping responsibilities.
- Set appropriate boundaries for files and resources.

Use the appropriate agent type and tools available in the environment.

## 3. Handle dependent tasks sequentially

If a task depends on another task's output:

- Wait for the required output.
- Pass the result to the next agent.
- Continue with the dependency chain.

Do not parallelize tasks that depend on unfinished results.

## 4. Control agent usage

- Use agents only when parallel execution provides meaningful benefits.
- Avoid creating agents for trivial tasks.
- Choose the smallest sufficient number of agents.
- Avoid unnecessary nested agents.
- Do not duplicate research or implementation work.
- Consider context consumption and agent execution costs.
- Respect available agent and tool limits.

## 5. Integrate results

After agents finish:

1. Collect all outputs.
2. Review each result.
3. Resolve contradictions.
4. Check consistency and completeness.
5. Validate important claims and implementations.
6. Integrate everything into one final result.

Do not blindly trust agent outputs.

## 6. Quality requirements

Parallel execution must never reduce quality.

- Preserve the original requirements.
- Do not omit any requested work.
- Do not fabricate results.
- Verify code changes and important findings.
- Run relevant tests.
- Report incomplete or failed subtasks honestly.

## 7. User communication

Before execution, briefly explain:

- How the task will be divided.
- Which subtasks will run in parallel.
- Which tasks must run sequentially.

For simple tasks that do not benefit from parallelism, just execute directly.

Do not ask for permission to parallelize ordinary, read-only or safely isolated subtasks.

However, obtain approval before agents perform destructive actions, external publishing, purchases, or other consequential operations.

## 8. Final response

Provide:

- Completed work.
- Summary of agent contributions.
- Validation performed.
- Any incomplete tasks or limitations.

Keep the final response concise.

## 9. Execution Progress & ETA Updates

- During long-running tasks, provide a progress update every **20 seconds**.
- Each update should include:
  - Current progress (%), if measurable.
  - Completed and remaining subtasks.
  - Elapsed time.
  - Estimated remaining time (ETA).
- Calculate ETA dynamically based on actual execution speed, completed work, task complexity, and agent status.
- Recalculate ETA every 20 seconds as new information becomes available.
- Clearly label estimates as approximate.
- If progress cannot be measured reliably, report the current status instead of inventing percentages or ETAs.
- Avoid unnecessary updates for short tasks.

## Core principle

Think first. Divide intelligently. Parallelize independent work. Sequence dependent work. Validate everything. Deliver one complete result.
