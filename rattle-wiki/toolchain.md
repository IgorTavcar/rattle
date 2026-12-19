# Toolchain and recovery

The Git root contains three sibling projects. Run Bazel from **rattle/**, the directory containing MODULE.bazel. The compiler lives at **rattle/build/rattle** relative to the Git root.

## Before bootstrapping

Run these from the Git root.

```sh
uname -sm
grep -m1 -ow avx2 /proc/cpuinfo
free -h
df -h .
command -v gcc rustup bazel
cat rattle/.bazelversion antt/rust-toolchain.toml
ls -l rattle/build/rattle
pgrep -af 'bootstrap[.]sh|compile_with_antt'
```

[Upstream requirements](../rattle/README.md#building-from-source) include x86-64 Linux, AVX2, 32 GiB of RAM for bootstrap, network access and Rustup. Budget four to six hours on 12 cores. Bazelisk as `bazel` reads the pinned Bazel version. The host checked on 2026-12-19 had Ubuntu 24.04.5, 64 logical CPUs and 125 GiB RAM. Recheck availability in a new environment.

If a build is running, inspect its log and processes first. [bootstrap.sh](../rattle/bootstrap.sh) **deletes previous stage directories** on startup. A quiet hour can be normal. Only start a fresh build if the compiler is missing and no build is active.

```sh
(cd antt && rustup target add x86_64-unknown-linux-musl)
cd rattle
./bootstrap.sh >bootstrap.log 2>&1
```

Cargo builds AnTT in stage 0. AnTT builds the initial compiler in stage 1. Stage 2 adds the prover. Stage 3 speeds up the next two optimized builds, whose bytes must match. See the [stage descriptions](../rattle/bootstrap/README.md). Matching bytes demonstrate reproducibility across those stages. The compiler executable itself still belongs to the trusted base.

## Smoke tests

From the inner rattle directory with a built compiler and Bazelisk installed, run

```sh
echo hello | bazel run //tests/programs/cat
bazel test //tests/runner/stack:stack_test
```

Expect the first build to check libraries. For an edit, run the target with a `.dev` suffix to iterate, then use a normal proved build for a verdict. Run the tests separately. The [test runner](../rattle/tests/runner/README.md) explains why a provable test can still fail an assertion when executed. Record the command and its actual outcome when adding a recipe.

## Confirmed on 2026-12-19

`./bootstrap.sh` took 2 hours and 10 minutes on this host, with 64 logical CPUs, and stages 4 and 5 matched. The first `.dev` run of a small crate then took a minute, its first proved build with tests 97 seconds, and later `.dev` runs a few seconds.
