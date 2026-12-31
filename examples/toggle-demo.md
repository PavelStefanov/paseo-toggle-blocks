# Toggle blocks demo

Open this file in Paseo's file preview with the toggle-blocks plugin running.

## Text inside a toggle

```toggle
Why the build failed
The `vitest` binary was missing because dependencies were not installed in the worktree.

Running `npm ci` restored them from `package-lock.json`, and the second run passed.
```

## Code inside a toggle

````toggle
Full npm test log
```text
> paseo-toggle-blocks@0.1.0 test
> vitest run

 Test Files  2 passed (2)
      Tests  10 passed (10)
```
````

## Text and code together

````toggle
Fix and the command to verify it
Lowered `requirements.paseo` to `>=0.23.0`, the first release with `addCodeBlockRenderer`.

```bash
npm run typecheck && npm test
```
````

## Expanded by default

```toggle-open
Summary that starts open
Use `toggle-open` when the section should be visible right away.
```

## Edge cases

```toggle
A title with no body
```

```toggle
```

```toggle
## Heading-style title
The `##` is removed from the title.
```

~~~toggle
Tilde fence with code inside
```ts
export const answer = 42;
```
~~~
