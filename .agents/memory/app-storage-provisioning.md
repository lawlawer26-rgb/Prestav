---
name: App Storage provisioning
description: Provisioning behavior for new web artifacts using Replit App Storage.
---

When `setupObjectStorage()` returns an internal bucket-creation error in a newly created app, wait until the app workflows have started and retry provisioning before treating storage as unavailable.

**Why:** Initial setup failed on repeated attempts before the storefront and API workflows were running, then succeeded after they were started.

**How to apply:** For a new web artifact that needs persistent uploads, start its managed workflows, then retry `setupObjectStorage()` once before asking the user to intervene.
