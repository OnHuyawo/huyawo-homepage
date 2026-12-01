# Huyawo

Static home of Antonio V. Franco’s independent research lab at https://huyawo.com/.

## Updating the homepage

Edit the shared markup in `tools/home.html.tmpl` and the matching text in
`tools/locales/*.json`. Run `python3 tools/generate.py` and commit the generated
HTML and sitemap with the sources. English is served at the root, with an alias
at `/en/`. Each other language has its own directory and canonical URL.

GitHub Pages serves the root of `main`. The pages need no runtime translation
service or build step on the server. To preview locally, run
`python3 -m http.server 3000` from the repository root.
