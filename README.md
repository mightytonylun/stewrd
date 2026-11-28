<div align="center">

# STEWRD Heritage Copilot

[![GitHub Pages](https://img.shields.io/badge/Try%20it-GitHub%20Pages-5c6a2b?style=flat-square)](https://mightytonylun.github.io/stewrd-heritage-copilot/)&nbsp;
[![Release](https://img.shields.io/github/v/release/mightytonylun/stewrd-heritage-copilot?style=flat-square&color=8b3a2f&label=Release)](https://github.com/mightytonylun/stewrd-heritage-copilot/releases)&nbsp;
![Status](https://img.shields.io/badge/Status-Early%20access-c0a882?style=flat-square)&nbsp;
[![Licence](https://img.shields.io/badge/Licence-PolyForm%20Noncommercial-6b6b6b?style=flat-square)](LICENSE.md)&nbsp;
![ICOMOS GA 2026](https://img.shields.io/badge/Presented-ICOMOS%20GA%202026%20Kuching-1f4e79?style=flat-square)

**A management copilot for non-professional heritage custodians.**

<a href="https://mightytonylun.github.io/stewrd-heritage-copilot/demo/"><img src="demo/preview.jpg" alt="STEWRD check-up of the Waller House" width="760"/></a>

[Open the Waller House demo](https://mightytonylun.github.io/stewrd-heritage-copilot/demo/) · [phone version](https://mightytonylun.github.io/stewrd-heritage-copilot/demo/phone.html)

*Presented at the ICOMOS General Assembly 2026, Kuching, in "Everyday Care at the Waller House" (21 October 2026)*

**[Try the tools](https://mightytonylun.github.io/stewrd-heritage-copilot/)** · [Releases](https://github.com/mightytonylun/stewrd-heritage-copilot/releases) · [Skill pack (Agent 0)](https://github.com/mightytonylun/heritage-copilot-skill)

</div>

STEWRD is an independent research project by Yilun Zhu: a set of small AI agents that help the people who look after heritage places,
such as volunteers, owner-custodians and community groups, notice change, record it and
decide what to do next. Each agent is a single web page that runs in the browser, with no
account, no build step and no server.

> *"My research is grounded in conservation practice: it addresses a problem I encounter directly in fieldwork — the gap between the knowledge produced by professional conservation and the people who actually look after heritage places day to day."*
> — Yilun Zhu

---

## The problem

Most small heritage sites have almost nothing to show people. No condition history that reads as a story, no professionally produced archive, no material that makes the place legible to someone who did not already care about it.

The people looking after these places, whether volunteers running a heritage house a couple of days a week, owner-custodians who inherited a listed property, or community groups maintaining a local landmark, know their buildings matter. They just don't know what to do next.

Conservation knowledge stays with professionals. Conservation Management Plans sit in filing cabinets. Every volunteer who takes over starts from scratch. The tools built for the sector assume training, resources and institutional continuity that most custodians simply don't have.

**STEWRD bridges that gap.** It does not replace professionals; it makes their knowledge persistent and accessible without requiring expertise to receive it.

---

## The framework: NRRT

STEWRD puts into practice **NRRT** (Notice, Record, Read, Tend), an everyday care cycle designed for non-specialist custodians:

| Step | What it means |
|------|--------------|
| **Notice** | Routine, attentive observation during regular visits: looking for change, not damage |
| **Record** | Lightweight capture: dated photos and a short plain-English note |
| **Read** | Comparing records across time to detect patterns. Where is the place stable, and where is it drifting? |
| **Tend** | Small, incremental responses to what the reading reveals, or deliberate, documented non-action |

> *"The most consequential heritage decisions are not the dramatic interventions but the small, repeated acts of attention that either happen or fail to happen between them."*

Each agent handles one part of the cycle.

---

## See it working

<table>
<tr>
<td width="55%">

**Waller House check-up**<br/>
One full check-up of the Waller House (Ivanhoe, Melbourne): the walk-round prompts, recording each element, the priority list and the care plan, with all the agents working together. Presented at the ICOMOS General Assembly 2026 in Kuching. Works on a laptop or a phone.<br/>
[Laptop demo →](https://mightytonylun.github.io/stewrd-heritage-copilot/demo/) · [Phone demo →](https://mightytonylun.github.io/stewrd-heritage-copilot/demo/phone.html)

</td>
<td><a href="https://mightytonylun.github.io/stewrd-heritage-copilot/demo/phone.html"><img src="docs/screenshots/demo-phone.png" alt="Phone walk-round" width="180"/></a></td>
</tr>
<tr>
<td>

**A1 · Condition Assessor**<br/>
Photograph a building element and the AI rates it Good, Fair, Poor or Critical, with a plain-English next step. Works on a phone, supports five AI providers and remembers your API key in the browser.<br/>
[Open Agent 1 →](https://mightytonylun.github.io/stewrd-heritage-copilot/agent-1/)

</td>
<td><a href="docs/screenshots/agent-1.png"><img src="docs/screenshots/agent-1.png" alt="Condition Assessor" width="300"/></a></td>
</tr>
<tr>
<td>

**A2 · Condition Report Digitiser**<br/>
A guided ten-section on-site form for structured condition recording. Saves and restores sessions, works offline and exports to text.<br/>
[Open Agent 2 →](https://mightytonylun.github.io/stewrd-heritage-copilot/agent-2/)

</td>
<td><a href="docs/screenshots/agent-2.png"><img src="docs/screenshots/agent-2.png" alt="Condition Report Digitiser" width="300"/></a></td>
</tr>
</table>

*Defects, works and photos in the demo come from the National Trust of Australia (Victoria) Property Condition Report 2026. That report gives no condition grades, so the grades and priorities shown are illustrative, and assessor results were prepared in advance rather than run live.*

---

## Agents

| | Agent | What it does | Status |
|--|-------|-------------|--|
| **A0** | **Heritage Document Analyser** | Reads a place's CMPs, condition reports and significance statements, and drafts a plain-English Place Brief plus the walk-round prompts for each check-up. Set up once, by a professional. | Live as a [skill →](https://github.com/mightytonylun/heritage-copilot-skill) |
| **A1** | **Condition Assessor** | Rates a photographed element and gives the next step. | [Live →](https://mightytonylun.github.io/stewrd-heritage-copilot/agent-1/) |
| **A2** | **Condition Report Digitiser** | Structured on-site condition recording. | [Live →](https://mightytonylun.github.io/stewrd-heritage-copilot/agent-2/) |
| **A3** | **Maintenance Planner** | Prioritises the repair schedule from A1 and A2 output, ranked by urgency, cost tier and consequence of inaction. | Planned · [in the demo](https://mightytonylun.github.io/stewrd-heritage-copilot/demo/) |
| **A4** | **Archive Organiser** | Structures accumulated assessment data into a discoverable, publishable archive. | Planned |

*Agent 0 runs today as `heritage-brief`, part of the free [heritage-copilot skill pack](https://github.com/mightytonylun/heritage-copilot-skill) for Claude. Bringing it inside the app is planned.*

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

---

## Who this is for

- Volunteer custodians managing heritage houses with no conservation background
- Owner-custodians of heritage-listed properties who need to know what to do next
- Small trusts and committees responsible for community heritage buildings
- Local government officers managing heritage asset portfolios
- Heritage professionals looking for a lightweight tool to leave with non-specialist clients

---

## Get started

Nothing to install. Open the [tools page](https://mightytonylun.github.io/stewrd-heritage-copilot/) in any modern browser, or download a single HTML file from [Releases](https://github.com/mightytonylun/stewrd-heritage-copilot/releases) and open it locally.

**On iPhone or Android:** Agent 1 has a *Take photo* button that opens the rear camera directly. Agent 2 is designed for tablets. The demo works on phones too.

## Early access

These tools are shared as they're built, and feedback from real custodians shapes what comes next. Try them on your property and [open an issue](https://github.com/mightytonylun/stewrd-heritage-copilot/issues) with what you find.

---

## Links

- [Tools page](https://mightytonylun.github.io/stewrd-heritage-copilot/) and [Waller House demo](https://mightytonylun.github.io/stewrd-heritage-copilot/demo/)
- [Research](https://mightytonylun.github.io/stewrd-heritage-copilot/research.html): the ICOMOS GA 2026 presentation and the SAHANZ 2026 paper behind STEWRD
- [heritage-copilot skill pack](https://github.com/mightytonylun/heritage-copilot-skill): Agent 0 and the Burra Charter assessment commands
- [Releases](https://github.com/mightytonylun/stewrd-heritage-copilot/releases)
- [Archive](archive/): earlier builds of Agent 2 and the development log

<details>
<summary><b>Repository layout</b></summary>

```text
stewrd-heritage-copilot/
├── index.html      tools page
├── research.html   research behind STEWRD
├── agent-1/        Condition Assessor
├── agent-2/        Condition Report Digitiser
├── demo/           Waller House walkthrough (laptop and phone)
├── docs/           screenshots for this README
└── archive/        earlier builds, kept for the record
```

</details>

## Citing STEWRD

If you use or discuss STEWRD in research, please cite the repository. GitHub's **Cite this repository** button (from [`CITATION.cff`](CITATION.cff)) gives the reference in APA and BibTeX.

## Author

Developed by **Yilun Zhu**, heritage consultant, Melbourne, as an independent research project.

## Use with care

STEWRD is a copilot, not a conservator.

- **Draft guidance only.** Every output is a draft for a person to review. AI can misread a photo or a document, so check what it tells you.
- **Call a professional.** For significant fabric, safety or structural concerns, or anything that may need a heritage permit, consult a qualified heritage practitioner before acting.
- **Your data stays with you.** Records and API keys are stored in your own browser. Photos you assess are sent only to the AI provider you choose, under that provider's terms.
- **No warranty.** The tools are provided as is, and you use them at your own risk. See the licence for the full terms.

## Licence

STEWRD is **free for non-commercial use** under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). Volunteers, community groups, charities, schools and research organisations can use, share and adapt it. Commercial use, such as paid consulting work or building it into a product, is not covered. For any use outside these terms, [contact the author](https://github.com/mightytonylun).

- **Earlier versions.** Versions up to and including v1.1 were released under the MIT License, and those copies remain under MIT.
- **Names.** "STEWRD" and "NRRT" are names reserved by the author. Adapted versions must not use them or suggest endorsement.
- **Third-party material.** Material drawn from the National Trust of Australia (Victoria) Property Condition Report 2026 in the demo remains the National Trust's and is not covered by this licence.
