// Paseo can remount a code block, for example when the chat re-renders a message. Keeping the
// open state outside the component lets a block survive that instead of snapping back.
const MAX_ENTRIES = 500;
const openState = new Map<string, boolean>();

function hash(text: string): string {
  let value = 5381;
  for (let index = 0; index < text.length; index += 1) {
    value = ((value << 5) + value + text.charCodeAt(index)) | 0;
  }
  return (value >>> 0).toString(36);
}

/** A key that stays the same for one block across remounts. */
export function blockKey(place: string, language: string, title: string, body: string): string {
  return `${place}|${language}|${hash(title)}|${body.length}|${hash(body)}`;
}

export function readOpen(key: string): boolean | undefined {
  return openState.get(key);
}

export function writeOpen(key: string, open: boolean): void {
  openState.delete(key);
  openState.set(key, open);
  if (openState.size > MAX_ENTRIES) {
    const oldest = openState.keys().next().value;
    if (oldest !== undefined) openState.delete(oldest);
  }
}
