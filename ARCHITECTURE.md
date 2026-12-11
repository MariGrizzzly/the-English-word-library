## Source layout

Classic scripts share the existing global scope and must load in the order listed in index.html. This extraction preserves behavior and wrapper order; it is not an ES-module rewrite. Do not reorder scripts or replace global functions without checking callers. Use branches and merge against current main; never force-push. Increment asset query versions for changed scripts/styles.

- `src/core/base.js`
- `src/sync/account-base.js`
- `src/auth/session.js`
- `src/club/setup.js`
- `src/ai/context.js`
- `src/lessons/adaptive.js`
- `src/lessons/daily.js`
- `src/packs/collections.js`
- `src/design/desk.js`
- `src/packs/renewable.js`
- `src/lessons/context-cards.js`
- `src/admin/dashboard.js`
- `src/progress/stages.js`
- `src/auth/access.js`
- `src/training/grading.js`
- `src/sync/merge.js`
- `src/lessons/ladder.js`
- `src/sync/journal.js`
- `src/training/alternatives.js`
- `src/training/catalog.js`
- `src/core/routes.js`
- `src/progress/catalog-stats.js`
