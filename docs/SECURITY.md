# What we protect

STEWRD has no server, accounts, database, analytics or payments. Everything runs in the visitor's browser, so
the list of things that can go wrong is short. Judge changes against this list rather than a general one.

## What matters

| What | Why | Rule |
|---|---|---|
| The visitor's AI key | It can spend their money | Kept in `localStorage`, sent only to the AI service they chose. Never logged, exported, put in a page address of ours, or shown again in full |
| Photos | They can show the inside of someone's home | Sent only to the chosen AI service, only when the person asks for a check, and redrawn first so location and phone details are left behind. If a photo can't be redrawn, it isn't sent. The logbook keeps a small thumbnail on the device |
| The logbook and reports | Often the only record a place has | Never lost to an update. Clearing needs a second tap. Exports stay complete |
| Trust in a grade | A wrong "Fair" could leave someone under a loose ceiling | Never invent or default a grade. The AI only answers small checks; the fixed rules in `agent-1/grading.js` set the grade, and `node --test agent-1/grading.test.js` must pass before they change |

## What could realistically go wrong

- **Text run as code.** Part names, notes, AI answers and imported files are all untrusted. Escape them before
  they reach `innerHTML`. This matters most, because a script on the page could read the key.
- **Someone else's code.** A third-party script could read the key too. Load none. Libraries are copied into
  `assets/vendor/`; Google Fonts styles are the one outside request.
- **Instructions hidden in a photo or document.** The AI's answer is only ever shown as text and a grade. It
  must never trigger an action.
- **An update that can't read old records.**

## Known limits, accepted for now

- The key sits unencrypted in the browser, so anyone using that unlocked device could use it. The visitor
  can remove it with "Forget this key".
- Google Gemini takes its key in the request address. That is how its service works.

## Not worth guarding against here

Server attacks, sign-in and session handling, and denial of service: there is nothing there to attack. Don't add
warnings, consent steps or complexity for them.

## Found a problem?

Please [message Yilun on LinkedIn](https://www.linkedin.com/in/yilun-zhu-archipadawan) rather than opening a
public issue.
