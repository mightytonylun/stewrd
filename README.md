<p align="center">
  <a href="https://mightytonylun.github.io/stewrd/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/brand/stewrd-mark-light.svg">
      <img alt="STEWRD mark: an arched doorway" src="docs/brand/stewrd-mark-dark.svg" width="72" height="72">
    </picture>
  </a>
</p>

<h1 align="center">STEWRD Heritage Copilot</h1>

<p align="center">
  <b>Everyday care for the places people love.</b><br>
  Small AI tools that help volunteers, owner-custodians and community groups<br>
  notice change at a heritage place, record it simply and know what to do next.
</p>

<p align="center">
  <a href="https://mightytonylun.github.io/stewrd/"><img alt="Try it on GitHub Pages" src="https://img.shields.io/badge/Try%20it-GitHub%20Pages-5c6a2b?style=flat-square"></a>
  <a href="https://github.com/mightytonylun/stewrd/releases"><img alt="Release" src="https://img.shields.io/github/v/release/mightytonylun/stewrd?style=flat-square&color=8b3a2f&label=Release"></a>
  <img alt="Status: early access" src="https://img.shields.io/badge/Status-Early%20access-c0a882?style=flat-square">
  <a href="LICENSE.md"><img alt="Licence: PolyForm Noncommercial" src="https://img.shields.io/badge/Licence-PolyForm%20Noncommercial-6b6b6b?style=flat-square"></a>
  <img alt="Presented at ICOMOS GA 2026, Kuching" src="https://img.shields.io/badge/Presented-ICOMOS%20GA%202026%20Kuching-1f4e79?style=flat-square">
</p>

<p align="center">
  <a href="https://mightytonylun.github.io/stewrd/demo/"><b>Open the Waller House demo</b></a> ·
  <a href="https://mightytonylun.github.io/stewrd/">Try the tools</a> ·
  <a href="https://github.com/mightytonylun/stewrd-skills">STEWRD Skills</a>
</p>

<br>

<p align="center">
  <a href="https://mightytonylun.github.io/stewrd/demo/"><img src="demo/preview.jpg" alt="The first STEWRD check-up of the Waller House: a photo of its east elevation, the Notice, Record, Read, Tend cycle and counts of buildings, elements and photos" width="100%"></a>
  <br>
  <sub>One check-up of the Waller House, Ivanhoe: the walk-round, each element recorded, the priority list and the care plan.</sub>
</p>

> [!NOTE]
> **Made for the people who look after heritage places.** Volunteers who open a historic house
> a couple of days a week, owners who inherited a listed home, and committees that keep up a local
> landmark. You don't need conservation training to use it. **Try it on your place and
> [tell us what you find](https://github.com/mightytonylun/stewrd/issues).**

<p align="center">
  <a href="#the-care-cycle">The care cycle</a> ·
  <a href="#a-check-up">A check-up</a> ·
  <a href="#the-stewrd-family">The STEWRD family</a> ·
  <a href="#why-stewrd">Why STEWRD</a> ·
  <a href="#get-started">Get started</a> ·
  <a href="#status">Status</a> ·
  <a href="#research">Research</a> ·
  <a href="#licence-and-credits">Licence</a>
</p>

<br>

## The care cycle

STEWRD puts into practice **NRRT**, an everyday care cycle for custodians who are not specialists.
Each tool handles one part of it.

<table>
  <tr>
    <td width="25%" valign="top">
      <h3>👁️ Notice</h3>
      Look for change, not damage, on each regular visit. Walk-round prompts say where to look.
    </td>
    <td width="25%" valign="top">
      <h3>📷 Record</h3>
      A dated photo and a short plain-English note. Agents 1 and 2 do this today.
    </td>
    <td width="25%" valign="top">
      <h3>📖 Read</h3>
      Compare records over time. Where is the place stable, and where is it drifting?
    </td>
    <td width="25%" valign="top">
      <h3>🌿 Tend</h3>
      Small, timely responses, or deliberate, documented non-action. Then back to Notice.
    </td>
  </tr>
</table>

> *"The most consequential heritage decisions are not the dramatic interventions but the small,
> repeated acts of attention that either happen or fail to happen between them."*

## A check-up

The Waller House demo runs one full check-up, with all the tools working together:

1. **Prepare:** a professional reads the place's documents once and sets up a Place Brief and
   walk-round prompts (Agent 0).
2. **Walk round:** the custodian follows the prompts on a phone, ticking off each element.
3. **Record:** each element is photographed and rated Good, Fair, Poor or Critical, with a plain
   next step (Agents 1 and 2).
4. **Plan:** the findings become a priority list and a care plan for the next visit (Agent 3,
   shown in the demo).

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://mightytonylun.github.io/stewrd/demo/phone.html"><img src="docs/screenshots/demo-phone.png" alt="The phone walk-round for the Waller House: today's prompts, one ticked off, each with its element codes" width="100%"></a><br>
      <sub><b>Walk round:</b> today's prompts on a phone. <a href="https://mightytonylun.github.io/stewrd/demo/phone.html">Phone demo →</a></sub>
    </td>
    <td width="50%" valign="top">
      <a href="https://mightytonylun.github.io/stewrd/agent-1/"><img src="docs/screenshots/agent-1.png" alt="Agent 1, the Condition Assessor: choose an AI provider, then upload a photo of one building element" width="100%"></a><br>
      <sub><b>Record:</b> photograph one element and get its condition and a next step. <a href="https://mightytonylun.github.io/stewrd/agent-1/">Agent 1 →</a></sub>
    </td>
  </tr>
</table>

*Defects, works and photos in the demo come from the National Trust of Australia (Victoria)
Property Condition Report 2026. That report gives no condition grades, so the grades and
priorities shown are illustrative, and assessor results were prepared in advance rather than
run live.*

## The STEWRD family

| | Part | What it's for | Status | Open |
|:-:|---|---|---|---|
| **A0** | **Heritage Document Analyser** | Reads a place's CMPs, condition reports and significance statements, and drafts a plain-English Place Brief and the walk-round prompts. Set up once, by a professional. | Live as a skill | [STEWRD Skills](https://github.com/mightytonylun/stewrd-skills) |
| **A1** | **Condition Assessor** | Photograph a building element and the AI rates it Good, Fair, Poor or Critical, with a plain-English next step. Works on a phone, supports five AI providers and remembers your API key in the browser. | Live | [Open](https://mightytonylun.github.io/stewrd/agent-1/) |
| **A2** | **Condition Report Digitiser** | A guided ten-section on-site form for structured condition recording. Saves and restores sessions, works offline and exports to text. | Live | [Open](https://mightytonylun.github.io/stewrd/agent-2/) |
| **A3** | **Maintenance Planner** | Ranks the repair schedule from A1 and A2 by urgency, cost tier and consequence of inaction. | Planned | [In the demo](https://mightytonylun.github.io/stewrd/demo/) |
| **A4** | **Archive Organiser** | Structures accumulated records into a discoverable, publishable archive. | Planned | |
| | **STEWRD Skills** | Five Burra Charter commands for Claude Code: read a place's documents, assess significance and condition, plan conservation works. Includes Agent 0. | Live | [GitHub](https://github.com/mightytonylun/stewrd-skills) |

<details>
<summary><b>Condition levels used by Agent 1</b></summary>

<br/>

Built from ICOMOS condition state definitions and Heritage Victoria guidelines:

| | Level | Headline | Who acts |
|--|-------|----------|---------|
| 🟢 | **Good** | Stable | No action needed |
| 🟡 | **Fair** | Monitor | Owner or standard tradesperson |
| 🟠 | **Poor** | Engage a tradesperson | Heritage tradesperson within 3–6 months |
| 🔴 | **Critical** | Refer to a specialist | Urgent; do not DIY |

</details>

## Why STEWRD

Most small heritage places have almost nothing to show people: no condition history that reads
as a story, no archive, nothing that makes the place legible to someone who didn't already care
about it. The people looking after them know their buildings matter. They just don't know what
to do next.

Conservation knowledge stays with professionals. Conservation Management Plans sit in filing
cabinets, and every volunteer who takes over starts from scratch. STEWRD doesn't replace
professionals; it makes their knowledge last between visits, without needing expertise to use it.

> *"My research is grounded in conservation practice: it addresses a problem I encounter directly
> in fieldwork — the gap between the knowledge produced by professional conservation and the
> people who actually look after heritage places day to day."*
> — Yilun Zhu

**Who it's for:** volunteer custodians of heritage houses; owner-custodians of listed
properties; small trusts and committees; local government officers managing heritage assets;
and heritage professionals who want a lightweight tool to leave with non-specialist clients.

## Get started

Nothing to install. Open the [tools page](https://mightytonylun.github.io/stewrd/)
in any modern browser, or download a single HTML file from
[Releases](https://github.com/mightytonylun/stewrd/releases) and open it
locally. Each tool is one web page, with no account, no build step and no server.

- **On a phone:** Agent 1 has a *Take photo* button that opens the rear camera directly. The
  demo works on phones too.
- **On a tablet:** Agent 2 is designed for tablets on site.
- **For the documents:** Agent 0 runs in Claude Code as part of
  [STEWRD Skills](https://github.com/mightytonylun/stewrd-skills).

## Status

> [!IMPORTANT]
> **Status:** STEWRD is in early access. What works today, what is partial and what's next:
>
> - **Works today:** Agent 1 (Condition Assessor) and Agent 2 (Condition Report Digitiser) on
>   the web; the Waller House demo on laptop and phone; Agent 0 as `heritage-brief` in
>   STEWRD Skills.
> - **Partly there:** Agent 3 (Maintenance Planner) is shown in the demo with results prepared
>   in advance; it isn't a tool of its own yet.
> - **Next:** Agent 4 (Archive Organiser), and bringing Agent 0 inside the app.
>
> Feedback from real custodians shapes what comes next. Please
> [open an issue](https://github.com/mightytonylun/stewrd/issues) with what you
> find.

**Use with care.** STEWRD is a copilot, not a conservator.

- **Draft guidance only.** Every output is a draft for a person to review. AI can misread a photo
  or a document, so check what it tells you.
- **Call a professional.** For significant fabric, safety or structural concerns, or anything that
  may need a heritage permit, consult a qualified heritage practitioner before acting.
- **Your data stays with you.** Records and API keys are stored in your own browser. Photos you
  assess are sent only to the AI provider you choose, under that provider's terms.
- **No warranty.** The tools are provided as is, and you use them at your own risk.

## Research

- **Everyday Care at the Waller House.** Oral presentation, ICOMOS General Assembly 2026,
  Kuching, 21 October 2026. Introduces the NRRT care cycle through a volunteer-led check-up of
  the Waller House, with STEWRD as its working toolset.
- **Present but Unread: Conservation Documentation and the Making of Architectural Absence.**
  Paper, SAHANZ 2026, Melbourne. Accepted after peer review, to be presented December 2026.

More on the [research page](https://mightytonylun.github.io/stewrd/research.html).
If you use or discuss STEWRD in research, please cite it: GitHub's **Cite this repository**
button (from [`CITATION.cff`](CITATION.cff)) gives the reference in APA and BibTeX.

<details>
<summary><b>Repository layout</b></summary>

```text
stewrd/
├── index.html      tools page
├── research.html   research behind STEWRD
├── agent-1/        Condition Assessor
├── agent-2/        Condition Report Digitiser
├── demo/           Waller House walkthrough (laptop and phone)
├── docs/           screenshots and the STEWRD mark
└── archive/        earlier builds of Agent 2 and the development log
```

</details>

---

## Licence and credits

STEWRD is free for non-commercial use under the [PolyForm Noncommercial License 1.0.0](LICENSE.md).
Volunteers, community groups, charities, schools and research organisations can use, share and
adapt it. Commercial use, such as paid consulting work or building it into a product, is not
covered; for that, [contact the author](https://github.com/mightytonylun). Versions up to and
including v1.1 were released under the MIT License, and those copies remain under MIT.
Copyright (c) 2026 Yilun Zhu. Required notices are in [NOTICE](NOTICE).

Material that is not the author's keeps its own terms; each item is listed with its owner,
source and terms in [ATTRIBUTION.md](ATTRIBUTION.md). The demo's defects, works and photographs
come from the National Trust of Australia (Victoria) Property Condition Report 2026, shown with
thanks; they remain the National Trust's and are not covered by this licence.

"STEWRD" and "NRRT" are names reserved by the author and are not covered by the licence. Adapted
versions must not use them or suggest endorsement.

<p align="center">
  <a href="https://mightytonylun.github.io/stewrd/"><img alt="STEWRD" src="docs/brand/stewrd-mark-dark.svg" width="28"></a><br>
  <sub>An independent research project by <a href="https://github.com/mightytonylun">Yilun Zhu</a>, heritage consultant, Melbourne. Not a product of the author's employer.</sub>
</p>
