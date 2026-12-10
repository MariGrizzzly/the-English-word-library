# English Library source layout

Production index.html is generated. Edit src/ and run python3 scripts/build.py, then python3 scripts/build.py --check. Commit both source and output. Do not edit the generated HTML directly.

The initial extraction preserves legacy global bindings, declaration hoisting, CSS order and startup order. These are source sections, not independent ES modules. Do not load separately or reorder.

## JavaScript build order
1. src/js/seed.js
2. src/js/core-legacy.js
3. src/js/cloud-account-club.js
4. src/js/content-services.js
5. src/js/adaptive-engine.js
6. src/js/lesson-planning.js
7. src/js/vocabulary-packs.js
8. src/js/dashboard-layout.js
9. src/js/context-practice.js
10. src/js/club-admin.js
11. src/js/progress.js
12. src/js/auth-recovery.js
13. src/js/answer-grading.js
14. src/js/cross-device-sync.js
15. src/js/bootstrap.js

CSS: src/css/library.css. Shell: src/index.template.html.

For future edits test login, vocabulary, lessons, grading, progress, clubs and cross-device sync before deployment. No database changes in this extraction. Initial reconstruction matches base 57a26cc28cb0a9fce8d9a2c00f3ac0cc487fe49e.
