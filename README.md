# AI, Decoded

The website for a public workshop at the Kenmore Library, co-led by Saanvi Datta and Jatin Kumar in 2026. It covers what AI is, where it goes wrong, and how to use it safely, with no tech background needed.

**[Open the site](https://jajji07.github.io/ai-decoded/)**

## The idea

"A very well-read autocomplete, not a mind." Anything a machine says is a solid black block, equally sure whether it is right or wrong. Anything a person does, checking, crossing out, circling, pressing a button, is in blue pen.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home: watch words being guessed, then choose a part |
| `what-ai-is.html` | Part 1: What AI Is, and Isn't |
| `using-ai-safely.html` | Part 2: Using AI Safely & Effectively |
| `where-it-goes-wrong.html` | Part 3: Where It Can Go Wrong |
| `everyday-life.html` | Part 4: AI at Work & in Everyday Life |
| `presenters.html` | Meet your presenters |
| `style.css`, `site.js` | All styles and all behavior |
| `img/` | Two photos, the share picture, the tab icon |
| `fonts/` | Archivo, with its license |

## Changing it

Plain HTML, CSS and JavaScript. No build step, no libraries, and nothing loaded from other sites. Edit a file, upload it, done.

- The header and footer are repeated in all six HTML files. Change one, change all six.
- The example sentences on the home page are in `site.js`, near the top, under "home". They are written in advance; keep the label that says so.
- Links between pages are relative, so the site works from the `/ai-decoded/` folder. Only the canonical and share tags in each `<head>` use the full address.

## Putting it online

1. In the repository, delete the old `index.html`, `img/` and any font folder.
2. Upload everything in this folder to the top level of the repository.
3. GitHub Pages updates the site by itself after a short wait.

## Printing

Every page prints as clean black text with all explanations and answers shown. The "Print these three things" button prints a single page.

## Font license

Archivo is used under the SIL Open Font License 1.1. See `fonts/archivo-LICENSE.txt`.
