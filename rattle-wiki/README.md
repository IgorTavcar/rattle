# Rattle field guide

Start here when returning to this checkout. These notes follow revision `3237c1496`. Check the linked sources when switching revisions.

| I want to… | Start here |
| --- | --- |
| Find or build the compiler, run a test | [Toolchain](toolchain.md) |
| Write a function and understand its proof obligations | [Language and proofs](proofs.md) |
| Connect a browser to a native game | [Browser integration](browser.md) |
| Evaluate an AI-generated proof | [Article notes and review checklist](agents.md) |
| Look up a tactic or an error | [Rattle skill](../skills/rattle/SKILL.md) and [AnTT skill](../skills/antt/SKILL.md) |

## Follow one program through the tree

1. Read the [source of max](../rattle/tests/programs/separate/a/src/lib.rt), then its [mathematical specification](../rattle/tests/programs/separate/a/specs/Lib.antt) and [proof](../rattle/tests/programs/separate/a/proofs/Lib.antt). All three fit on a screen if you search for `max` and `larger`.
2. The front end lowers the source to MIR. The [proof generator](../rattle/compiler/proving/derivation/README.md) turns the MIR and contracts into obligations. AnTT checks the resulting proof terms. Its [primer](../antt/docs/primer.md) explains the underlying language.
3. The [backend refinement theorem](../rattle/compiler/backend/refinement/README.md) connects MIR to machine execution under the [x86 and Linux model](../x86-model/README.md). Read the [threat model](../rattle/docs/THREAT_MODEL.md) before making a claim about a binary. Source lowering, the checker, the model and build machinery all carry trust assumptions.

## Examples worth reopening

- [Word frequency](../rattle/tests/first_programs/word_frequency/src/main.rt) uses the Rust dialect for everyday containers and strings.
- [cat](../rattle/tests/programs/cat/src/main.rt) shows how to specify IO, including partial writes.
- [exprc](../rattle/examples/exprc/README.md) ties the behavior of emitted machine code to a small interpreter.
- [Ray tracer](../rattle/examples/ray_tracer/README.md) connects real arithmetic, floating point and parallel code.

The [project overview](../README.md) calls this an unaudited research preview. Use trusted inputs and review what each contract actually promises.
