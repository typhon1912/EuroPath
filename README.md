<p align="center">
  <img src="docs/images/banner.svg" alt="EuroPath: a new country, a little less unknown" width="100%">
</p>

<p align="center">
  <strong>A free assistant that helps international students come to Europe, settle in and stay.</strong>
</p>

<p align="center">
  <a href="#the-demo">Demo</a> ·
  <a href="#the-problem">Problem</a> ·
  <a href="#what-we-are-building">What we are building</a> ·
  <a href="#how-it-will-work">How it will work</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#background">Background</a> ·
  <a href="#team">Team</a>
</p>

> **Status: demo.** You can try the idea on your own computer. The answers are prepared in advance, come with their official sources and **have not been legally reviewed yet**. Please don't base a real application on them.

## The demo

Say where you are from, which country you want to study in and which city. EuroPath then answers questions for that route, shows the source behind each answer and builds a dated plan. It covers visas, health insurance, address registration and staying on to work, for students from outside the EU who are moving to Hamburg or Munich.

![Start page: I'm from India and I want to study in Germany, in Munich](docs/images/demo-start.png)

![An answer with its official source beside it](docs/images/demo-answer.png)

### Every step in pictures

| Choose a country, then a city | A country we don't cover yet |
|---|---|
| ![Germany is chosen and the page asks which city](docs/images/demo-city.png) | ![France is chosen and the page says it is not covered yet](docs/images/demo-not-covered.png) |
| **A question without a checked answer** | **My path, with dates** |
| ![The chat says it has no checked answer and offers the closest questions](docs/images/demo-no-answer.png) | ![A plan with dates for the move](docs/images/demo-path.png) |

**City guide**

![The guide for Munich](docs/images/demo-guide.png)

**On a phone**

| Start | Answer | Source | My path |
|---|---|---|---|
| ![Start page on a phone](docs/images/demo-phone-start.png) | ![Answer on a phone](docs/images/demo-phone-answer.png) | ![Source on a phone](docs/images/demo-phone-source.png) | ![Dated plan on a phone](docs/images/demo-phone-path.png) |

### Run it

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
npm install
npm run build
npm start
```

Then open <http://localhost:3000>.

**What the demo does not do yet:** there is no live language model, so it only finds prepared answers. The community, accounts and document upload are not included. Local tips are made-up examples and marked as such. Your route and plan stay in your browser.

<details>
<summary>For developers</summary>

| Folder | What is in it |
|---|---|
| `app/`, `components/`, `lib/` | The website (Next.js and TypeScript) |
| `assistant/` | Matches a question to a prepared answer. No network calls |
| `content/` | Sources, answers, steps and tips as JSON |

`npm run dev` starts a development version, `npm run check-content` checks the content files, and `npm test` runs the test questions. The test measures whether the right prepared answer is found, not whether it is legally correct.

</details>

## The problem

Studying in another country starts with rules that are hard to find and harder to understand.

- **Before arrival:** confusing visa paperwork can delay a move or postpone a whole semester.
- **After arrival:** unclear rules, such as those on health insurance, can lead to unexpected fines.
- **After graduation:** many international graduates leave the EU again.

The official information usually exists, but it is spread across EU, national and city websites, often in a language the student is still learning.

## What we are building

| | Planned feature | What it means for students |
|---|---|---|
| 💬 | **Assistant** | Ask a question in plain words and get an answer based on official EU, national and city sources. |
| 🔗 | **Sources** | Every answer links to the official pages it came from, so it can be checked. |
| 🤝 | **Community** | Exchange experience with other students and with local advisors. |
| 🎓 | **Connections** | Find links to universities and travel agencies. |

**Our principles**

- Free to use, with no account required
- No unrelated advertising
- A language model hosted in Europe
- Official sources first, always shown

## How it will work

```mermaid
flowchart LR
    A["Choose where you come from<br/>and where you are going"] --> B["Ask your question"]
    B --> C["EuroPath searches<br/>official sources"]
    C --> D["Answer with links<br/>to those sources"]
    D --> E["Ask the community<br/>or a local advisor"]
```

## Roadmap

These are our targets, not results.

| | Launch<br>Year 1 | Growth<br>Years 2–3 | Scale<br>Years 4–5 |
|---|---|---|---|
| EU countries | 4 | 8–10 | 15+ |
| University partnerships | 20 | 50+ | 100+ |
| Ambassadors and advisors | 200+ | 500+ | 1,000+ |
| Prospective students reached | 20,000 | 100,000 | 250,000+ |

## Background

The EU has already invested in this problem. [ACROSS](https://cordis.europa.eu/project/id/959157) was a research project on digital public services across borders. It ran from February 2021 to April 2024 with about €4 million in EU funding. In its prototype, people chose their origin, destination and purpose, and a virtual assistant guided them.

EuroPath takes up that idea with a focus on international students. It is an independent project and is not affiliated with ACROSS or the European Union.

## Team

We are a team of four. For now we go by aliases:

| | Alias |
|---|---|
| 🧭 | **Captain Compass** |
| 🛂 | **The Stamp Collector** |
| 🚆 | **Night Train** |
| 🥐 | **Agent Croissant** |

Contact details will follow.

## Please note

EuroPath will provide information, not legal advice. For binding decisions, the responsible authority always has the final word.
