# STEM Through Sci-Fi — static prototype

A basic static reconstruction of the WordPress story pages and contact page. The original landing page is intentionally replaced with a temporary story index so it can be redesigned later. Images were omitted as requested.

## Included

- Contact page
- `x =` branching story
- `The Side You'll Never Be On` branching story
- `The Holo-Reviewer` quiz story
- `Ionea Sunset Planet` quiz story
- Exported custom CSS with small responsive and accessibility adjustments
- Plain JavaScript for story choices, quiz feedback, and reading progress

The source is plain HTML, CSS, and JavaScript. Nginx serves the static files; there is no WordPress runtime, database, or application backend. Story choices reveal the selected branch. Quiz answers are checked in the browser and correct answers reveal the next section; no scores or visitor progress are saved.

## Preview locally

With Docker installed:

```sh
docker build -t stem-through-scifi .
docker run --rm -p 8080:80 stem-through-scifi
```

Then open `http://localhost:8080`.

## Deploy on Railway

1. Create a GitHub repository and push this folder’s contents to its default branch.
2. In Railway, create a project from that GitHub repository. Railway will use the included `Dockerfile`.
3. Open the generated Railway domain and review the pages before changing any public address.

To keep the existing `wp.wpi.edu` address, WPI’s web/DNS administrator will need to configure a redirect or route for it. This prototype does not change that domain.
