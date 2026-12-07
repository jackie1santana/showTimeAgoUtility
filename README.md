# ShowTimeAgo

[![npm version](https://img.shields.io/npm/v/showtimeago)](https://www.npmjs.com/package/showtimeago)
[![Tests](https://github.com/jackie1santana/showTimeAgoUtility/actions/workflows/unit-test-action.yml/badge.svg)](https://github.com/jackie1santana/showTimeAgoUtility/actions/workflows/unit-test-action.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**Pass in a timestamp. Get back `2 minutes ago`.** No configuration, no runtime dependencies, and no date-formatting setup. Just plug it into a comment, activity feed, or notification.

## Quick start

```sh
npm install showtimeago
```

```js
import showTimeAgo from 'showtimeago';

const timestamp = new Date(Date.now() - 2 * 60_000);
showTimeAgo(timestamp); // "2 minutes ago"
```

Already have a timestamp from an API? Pass it straight in: `showTimeAgo(comment.createdAt)`. Use an ISO 8601 string with a timezone (for example, `2024-07-17T17:12:00Z`) or a JavaScript `Date`. Prefer Yarn? Run `yarn add showtimeago`.

| Elapsed time | Example output |
| --- | --- |
| Now | `now` |
| 10 seconds | `10 seconds ago` |
| 1 minute | `about a minute ago` |
| 3 hours | `3 hours ago` |
| Exactly one day, at 3:30 p.m. local time | `Yesterday at 3:30 PM` |
| 2 weeks | `14 days ago` |
| About 3 months | `3 months ago` |
| 2 years | `2 years ago` |

## Use it in a project

### React: comment timestamp

The `<time>` element keeps the original timestamp available to browsers and assistive technology, while readers see the relative label.

```jsx
import showTimeAgo from 'showtimeago';

export function CommentTimestamp({ createdAt }) {
  return <time dateTime={createdAt}>{showTimeAgo(createdAt)}</time>;
}
```

### Node.js: activity feed

```js
const showTimeAgo = require('showtimeago');

function activityLabel(event) {
  return `${event.title} · ${showTimeAgo(event.createdAt)}`;
}
```

### Browser: no build step

```html
<time id="timestamp"></time>
<script type="module">
  import showTimeAgo from 'https://cdn.jsdelivr.net/npm/showtimeago@4.0.11/+esm';

  const date = new Date(Date.now() - 2 * 60_000);
  const label = document.querySelector('#timestamp');
  label.dateTime = date.toISOString();
  label.textContent = showTimeAgo(date);
</script>
```

### Browser: refresh a label without reloading

Use the npm import with your frontend build tool. This wires a clock to a plain HTML element; the package itself does not start timers.

```html
<time id="last-updated" datetime="2024-07-17T17:12:00Z"></time>
```

```js
import showTimeAgo from 'showtimeago';

const label = document.querySelector('#last-updated');
const render = () => { label.textContent = showTimeAgo(label.dateTime); };

render();
const timer = setInterval(render, 60_000);
// If this view is removed, call clearInterval(timer).
```

## A few useful details

- Call the function again when you need a fresh label. It does not update the screen by itself.
- Labels are in English. Week-old dates stay in days until the month range; `Yesterday at …` uses the device or server’s local time.
- Invalid or future dates throw an error. If your API returns Unix **seconds**, convert them with `new Date(seconds * 1000)`.
- On npm v4.0.11, wrap Unix **milliseconds** with `new Date(milliseconds)`. The [development branch](https://github.com/jackie1santana/showTimeAgoUtility/tree/development#readme) also accepts milliseconds directly; that change is not on npm yet.

## Development

```sh
npm ci
npm test -- --runInBand
```

Made by Jackie Santana. [Contributing](CONTRIBUTING.md) · [Report an issue](https://github.com/jackie1santana/showTimeAgoUtility/issues) · [MIT license](LICENSE)
