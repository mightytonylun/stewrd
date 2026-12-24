---
name: verify
description: Check that STEWRD works by opening it in a real browser on phone and laptop. Use after changing any page, tool, style or script, and before every commit or pull request that touches them.
---

Done means a custodian could use what you changed, on a phone, without help.

1. Run `python3 .claude/skills/verify/verify.py --shots /tmp/shots` from the repo root. It opens every
   page at phone and laptop size, logs parts by hand, runs a photo check with a faked AI answer, and
   opens the report form with no signal. It needs Python's `playwright` and Chrome.
2. Look at the screenshots of the pages you changed. The script can't see ugly: check overlapping words,
   cut-off tiles, unreadable contrast and lone words at the end of a heading. Check dark mode too if you
   touched colour.
3. Use the thing you changed yourself, then try to break it: an empty form, a very long part name, Back
   halfway through, a second visit with saved records.
4. If you found a bug the script missed, add a check for it.

Fix what fails and run it again. In the pull request, say what you ran and what you looked at, and attach
the screenshots that changed. If something could not be checked, say so; never report it as passing.

Never put a real AI key in a test, and never weaken a check to make it pass.
