# rahul21chavan.github.io

Personal portfolio of **Rahul Chavan**, AI Engineer & Data Scientist. Live at **https://rahul21chavan.github.io**.

Hand-built with plain HTML, CSS and JavaScript: no framework, no build step.

## Features

- Animated neural-network background in the hero (canvas, pauses when off-screen)
- Typing role rotator and count-up metrics
- Live GitHub data on project cards (language, stars) from the public GitHub API, cached per session
- Project filters (GenAI, data engineering, learning)
- Scroll-spy navigation, scroll progress bar and reveal-on-scroll animations
- Light and dark themes that follow the system setting, with no flash on load
- Responsive mobile menu, keyboard accessible, respects `prefers-reduced-motion`, print-friendly

## Structure

```
index.html              page content and SEO metadata
assets/css/style.css    design tokens, layout and components
assets/js/main.js       interactions, project rendering, GitHub enrichment
data/projects.json      work highlights, open-source projects and case studies
case-studies/           long-form case-study pages
```

To add a project, add an entry to `data/projects.json`. No code changes are needed.

## Run locally

```bash
python -m http.server 8000
# open http://localhost:8000
```
