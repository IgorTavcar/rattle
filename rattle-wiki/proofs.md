# From a function to a proof

Read the [guide](../rattle/docs/GUIDE.md) and [dialect rules](../rattle/tests/dialect/README.md) before porting Rust. The dialect is a per-module choice.

| Operation | Plain Rattle | Rust dialect |
| --- | --- | --- |
| Select it | Default for .rt | .rs or `#![dialect(Rust)]` in .rt |
| Index a slice or add integers | Prove bounds or absence of overflow | Generated checks can panic |
| Narrow an integer | Prove it fits | Truncates |
| Let a struct go out of scope | Consume it or implement Drop or Copy | Implicit drop |
| Add a contract | Write it in .rt | Use .rt with the attribute |

A .rt submodule of a .rs file defaults to plain Rattle. A Rust compiler accepting a shared subset tells you little about Rattle library coverage, generated obligations or proof success.

## Read max as a worked example

The [implementation](../rattle/tests/programs/separate/a/src/lib.rt) branches on `x < y`. Its clause `ensures { result ≡ specs.larger x y }` relates the return value to an AnTT function. The [spec](../rattle/tests/programs/separate/a/specs/Lib.antt) defines that function over natural numbers. The [proof](../rattle/tests/programs/separate/a/proofs/Lib.antt) splits the branch fact in two and uses `grind_qf` in each arm. Changing the implementation to always return x would violate the contract when x is smaller. A promise that the result merely fits in a byte would miss that bug.

## Writing the next function

1. Decide what callers need. A caller proves each `requires` and gets each `ensures` on return. Refer to a shared borrow as `x.now` and a mutable borrow as `x.old` and `x.new`. State both the intended change and what must stay unchanged.
2. Choose the progress claim. A safe function may panic or loop. `#[never_panics]` rules out panic. `#[total]` also requires termination under the documented scheduling assumptions. Keep blocking IO outside total logic. Resource exhaustion can still abort a verified program.
3. Define reusable mathematics in specs/Lib.antt. The contract prelude is available in clauses. Standalone AnTT files need imports. Use [the skill's import template](../skills/rattle/SKILL.md) and check names against the example.
4. Put the default tactic in proofs/Lib.antt. Run `bazel run //package:name.dev` with the actual label and use the emitted goal names. The generated needs and goals modules have no source file to edit.
5. Give loops an invariant that holds on entry and survives each iteration. For total loops give a decreasing measure, often the number of items remaining. See [the loop example](../rattle/docs/REFERENCE.md#a-loop). For a stuck arithmetic goal check for a real boundary bug before adding lemmas. For an inductive fact prove a separate lemma.
6. Build normally and test edge cases. A useful negative control is to introduce a wrong return value temporarily, confirm rejection, then restore and rebuild. Keep proof status separate from runtime results.

## Names that only an error shows

[Tetris](../rattle/examples/tetris/proofs/Invariants.antt) was proved by asking for wrong names. `record { zzz = tt }` lists a function's loops, and `λ now. now.zzz` lists what an invariant can see.

- A `for _ in a..b` loop has `now.for-counter` and `now.for-end`. A second loop over `row` is `loop-row-2`.
- An array literal `[0; 10]` is `replicate 10 0`. To match it with a list written out in a spec, put `unfolding native.List.replicate` under the signature.
- The next counter is `(i + 1) % address_space target`. Prove that it equals `i + 1` in a typed `let` with `grind_qf`, and import `address_space` from `RattleLanguage.Target`.
- To test that contracts catch bugs, copy the crate to a few sibling folders, break each copy, and build them in one `bazel build --keep_going`.
