# Contributing to RAAH

1. Fork the repository on GitHub. Clone your fork and create a branch with `git switch -c fix/describe-the-change`.
2. Use Node.js 22.13 or later and run `npm ci` from the root.
3. Edit the source files under `work/`. Restart `npm start` after editing to rebuild the game. Open http://127.0.0.1:8833/ and check the feature.
4. Run `npm test`. For changes to ride controls, maps or saving, run `npm run test:ride` with Chrome available. For online room changes, run `npm run test:crew`.
5. Use `git status` to review the changes. Commit the source files to your branch and push to your fork. Open a pull request against `lavkumar31-cpu/raah-delhi-grand-tour:main`.

Describe what changed, how you tested it, and any impact on mobile controls or saved trips. Add a screenshot for visible changes. Include source and license details for new assets.

Keep private keys, credentials, generated builds, device logs and customer data out of commits. Test room logic locally. Opening a pull request does not deploy the live game.
