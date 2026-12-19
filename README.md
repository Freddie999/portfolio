# Frederick Abalo — geospatial software & spatial analytics

[Live portfolio](https://freddie999.github.io/portfolio/) · [GitHub profile](https://github.com/Freddie999)

A minimalist portfolio with system typography, a restrained palette, an optional animated spatial field, a filterable work index, project case studies, background and contact pages, and a portfolio guide with text and voice controls.

## Develop and publish

The site is static HTML, CSS, and JavaScript, served from `main` by GitHub Pages. `.nojekyll` preserves the buildless deployment. Node is managed with mise; the generator has no npm dependencies.

```sh
node scripts/build.mjs
node --test tests/*.test.mjs
uv run --no-project --managed-python --python 3.14 python -m http.server 8000
```

Open `http://localhost:8000`. Project content lives in `assets/projects.mjs`. `scripts/build.mjs` generates the home, work, about, contact, 404, and project pages. Commit the generated pages alongside source changes.

## Portfolio guide

Visitors ask a question and get a short AI answer with links to the pages it came from.

- **Service:** `chat-worker/` is a small Cloudflare Worker that runs Gemma 4 26B on Workers AI. It is meant to stay on Cloudflare's free plan, where going past the daily allowance returns an error instead of a bill. There is no API key in this repository.
- **Grounding:** the model sees only the facts in `assets/knowledge.mjs` and `assets/projects.mjs`. The Worker rejects replies with numbers that aren't in those facts, code, years-of-experience or team-leadership claims, project rankings, or tools credited to Zipline that the site doesn't credit. These checks catch common mistakes, not every mistake, so answers link to their source pages.
- **Saved answers:** greetings, work authorization, and pay always get a written answer. The same file answers common questions whenever the AI is unavailable, over its limit, or rejected by a check.
- **Limits:** 6 questions a minute and 30 a day per visitor, and 300 a day in total. Only this site's pages can call the service from a browser.
- **Privacy:** questions go to Cloudflare to be answered. The Worker doesn't log or store them. To count questions it keeps a salted hash of the visitor's address, deleted at 00:00 UTC.
- **Voice:** dictation starts only after a click, and the transcript waits in the input for review. Some browsers use an external speech service. Read-aloud is opt-in.

Try it locally with an [Ollama](https://ollama.com) model standing in for Cloudflare, then run the question set against it:

```sh
node chat-worker/dev.mjs qwen3.5:4b   # http://localhost:8787/portfolio/
NO_LIMITS=1 node chat-worker/dev.mjs  # needed for the full question set
node chat-worker/eval.mjs
```

The service runs at `https://portfolio-chat.freddie999.workers.dev`. Deploy changes from `chat-worker/` with `npx wrangler deploy`; the address is set as `CHAT_URL` in `assets/assistant.mjs`. While `CHAT_URL` is empty, visitors get the saved answers. Redeploy whenever the facts change.

## Checks

The test suite checks project and source integrity, saved answers, the chat service's limits and reply checks, generated local links, case-study routes, and image descriptions. `chat-worker/eval.mjs` asks a running chat 25 visitor questions and checks the answers.

## Content and credits

Project descriptions preserve academic context, team attribution, results, and limitations. Employer code and operational source datasets are not included. The portrait is Frederick's LinkedIn profile photo. Project thumbnails come from the existing portfolio and analytical outputs.

The earlier visual direction was inspired by [Tarik Moody's portfolio](https://builds.tarikmoody.com/); this implementation, content, animation, and assistant are independently authored. No reference-site code, portrait, or project assets are copied. Historical theme copyright is preserved in [LICENSE.md](LICENSE.md).

Chat model: [Gemma 4](https://ai.google.dev/gemma) on [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/). Typography uses system fonts with no external font requests.
