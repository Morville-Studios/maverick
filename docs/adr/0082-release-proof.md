# 0082 · Commit preflight and browser release checks

REL12-02 uses the Git index, including staged deletions and additions, as the proposed commit. Export it to a fresh temporary directory. Run the staged verifier without access to the working tree's build outputs or dependencies. Verify directly invoked CI scripts, install locked tools, check generated file parity, compile and run tests. Compare tracked contents before and after verification. Never sync a stale tracked file or stage changes in the developer repository. Exercise failures using only disposable repositories.

REL12-05 extends the existing Playwright CI checks without changing release triggers, permissions or npm publication policy. Use locally served project files, a deliberate broken route and explicit WebGL2 capability results. Preserve the Chromium tutorial gate. Exercise saves and delivery even without WebGL2. Cross-engine compatibility evidence is separate from physical graphics, phone and headset qualification.
