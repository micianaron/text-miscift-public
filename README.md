# Miscift Text

[Open Miscift Text](https://text.miscift.com/) · [All tools](https://text.miscift.com/tools) · [Guides](https://text.miscift.com/guides) · [Benchmarks](https://text.miscift.com/benchmarks) · [Public source](https://github.com/micianaron/text-miscift-public) · [Release downloads](https://github.com/micianaron/text-miscift-public/releases)

![Miscift Text](site/assets/banner.jpg)

Count words and characters, compare drafts, find repeated phrases and estimate speaking time in your browser.

Paste a draft into the word counter and select only the paragraphs that count toward your limit. Open Compare drafts to see what changed between versions.

## 7 tools

- [Word counter](https://text.miscift.com/word-counter)
- [Compare drafts](https://text.miscift.com/compare-drafts)
- [Find and replace](https://text.miscift.com/find-and-replace)
- [Character counter](https://text.miscift.com/character-counter)
- [Keyword frequency](https://text.miscift.com/keyword-frequency)
- [Sentence length](https://text.miscift.com/sentence-length)
- [Speech timer](https://text.miscift.com/speech-timer)

Clear saved drafts before leaving a shared computer. Word boundaries can vary by language.

## Run locally

From the repository root, run `python3 -m http.server 8421 --bind 127.0.0.1 --directory site` and open http://127.0.0.1:8421/. No build step or API key is required.

The public source uses noindex for previews. The release ZIP is a snapshot of v1.0.0. The main branch includes later fixes.

## Verify a change

Keep the local server running. The [browser tests](tests/run.mjs) expect Chromium at `/usr/bin/chromium`. With Node.js 22 or later, run the following in a second terminal.

```sh
npm install --no-save --package-lock=false playwright-core@1.66.1
node tests/run.mjs
node tests/cases.mjs
```

Compare the [recorded examples](benchmarks/examples.json) with the [test notes](benchmarks/README.md). Check the menu on narrow screens, switch languages and repeat the affected task in both themes.

## Code and feedback

- [Tool logic](site/app.js), [navigation](site/navigation.js), [languages](site/language.js) and [styles](site/css/product.css)
- [Team](https://text.miscift.com/about), [privacy](https://text.miscift.com/privacy) and [media library](https://text.miscift.com/media-library)
- [Report a bug](https://github.com/micianaron/text-miscift-public/issues) with the tool URL, browser, steps, expected outcome and actual result. Use fictional data.
- [Review Miscift Text on Trustpilot](https://www.trustpilot.com/review/text.miscift.com) · [More Miscift projects](https://miscift.com/)

Application code uses the [GNU GPL version 3](LICENSE). See the [project notices](NOTICE.md) and [third-party credits](site/credits.txt) for separate asset and library terms.
