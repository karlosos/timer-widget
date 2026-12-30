[DEVELOPMENT.md](DEVELOPMENT.md) explains how to build, test and release this project. `native/` and `site/` have their own `AGENTS.md`.

## Pull requests

Every pull request that changes how the app, the website or the documents look must show photos of the result in its description:

```md
![The page](./page.png)
```

- Photograph the real app or page, built from the branch.
- Add one for each place that changed, and for phone size if that changed too.
- For an animation, photograph a telling moment, or attach a short video.
- Upload the pictures with `gh pr create --body-file body.md --attach ./page.png` (or `gh pr edit`), which replaces the paths in the description. Don't commit them.
