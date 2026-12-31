# Toggle blocks demo

Open this file in Paseo's file preview with the toggle-blocks plugin running.

## 1. Collapsed by default

```toggle
Collapsed toggle
This body is hidden until you press the title.
```

## 2. Expanded by default

```toggle-open
Expanded toggle
This body is visible right away.
```

## 3. Markdown body

```toggle
Table, list and file link
| Step | Result |
| ---- | ------ |
| Build | passed |
| Test | passed |

- first item
- second item with **bold** and `inline code`

See [the parser](../shared/parse.ts).
```

## 4. Nested code block (four-backtick outer fence)

````toggle
Build log
Command:

```bash
npm run build
```

Output:

```text
> tsc --noEmit
done in 1.2s
```
````

## 5. Tilde fence

~~~toggle
Tilde fence with nested code
```ts
export const answer = 42;
```
~~~

## 6. Toggle inside a toggle

`````toggle
Outer toggle
Some text before the inner toggle.

````toggle
Inner toggle
```bash
echo nested
```
````
`````

## 7. Title only

```toggle
A title with no body
```

## 8. Empty block

```toggle
```

## 9. Heading marks in the title

```toggle
## Heading-style title
The `##` is stripped from the title.
```
