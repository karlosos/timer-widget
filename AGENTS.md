[DEVELOPMENT.md](DEVELOPMENT.md) explains how to build, test and release this project. `native/` and `site/` have their own `AGENTS.md`.

## Pull requests

Every pull request that changes how the app, the website or the documents look must show photos of before and after, side by side in its description:

```md
| Before | After |
| --- | --- |
| ![The page before](./before.png) | ![The page after](./after.png) |
```

- Photograph the real app or page: before from `master`, after from the branch, both at the same size and in the same state.
- Add a pair for each place that changed, and for phone size if that changed too.
- For an animation, photograph the same moment in both, or attach a short video.
- Upload the pictures with `gh pr create --body-file body.md --attach ./before.png --attach ./after.png` (or `gh pr edit`), which replaces the paths in the description. Don't commit them.
