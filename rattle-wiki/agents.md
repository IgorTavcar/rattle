# What an agent can prove

Reading notes on [Developers Digest, *Anthropic Rattle in 6 Minutes*](https://www.youtube.com/watch?v=KZW4Z11MnuM), based on the supplied 19 December 2026 summary. The repository links below explain the claims independently of the video.

The useful division of work is for people to review the intended behavior, for an agent to search for proofs, and for a checker to validate the terms it finds. A human can often review a short conservation law more easily than every branch that updates balances. A transfer to the same account, for example, should leave that balance unchanged. If the specification excludes self-transfers, a successful proof says nothing about that case.

## How to supervise a proof attempt

1. Write down the inputs, permitted failures and observable outputs. Include edge cases such as a full board or a move at a wall. Save the original statement for review.
2. Ask the agent to explain each unmet obligation. It might reflect a bug, a missing loop invariant, a weak callee contract, or the limits of automation. Rejection alone does not demonstrate a counterexample.
3. Review changes to preconditions, postconditions, axioms and build flags along with code. The [Rattle skill](../skills/rattle/SKILL.md) specifically warns against weakening a claim to get a pass.
4. Ask for the exact target, command and verdict. Check interaction and resource behavior separately. A total theorem about one helper does not establish that the whole application terminates or meets its users' needs.

## What the demonstrations establish

- [AnTT design](../antt/README.md) favors predictable inference, explicit annotations when necessary, and declaration-level caching. The project reports a preliminary cold check of translated Mathlib in about six minutes on 16 cores. That timing measures checking existing terms. It gives no estimate for finding a new proof.
- [Translation notes](../antt/mathlib/README.md) report 230,940 eligible theorems with 88 omitted. The 1.4 GB figure concerns a separate translation of an existing Lean proof. Read its assumptions separately from the benchmark.
- [zlib](../rattle/examples/zlib/README.md) compares several implementations against a common reference decoder. This makes optimization review easier because the public correctness claim stays fixed. The reported performance is preliminary.
- [Machine model](../x86-model/README.md) and [threat model](../rattle/docs/THREAT_MODEL.md) describe what connects a verified program to Linux execution. The research preview leaves parts of that chain trusted.

These are upstream reports. No benchmark was reproduced for these notes.
