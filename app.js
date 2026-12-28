// app.js: the moving parts of haohmaru.com. Replays the terminal session and
// counts the files the page loaded. Without it the page still reads the same.
// Generated with Claude Code 2.1.358, Claude Fable 5.2 (claude-fable-5-2)
// https://claude.com/claude-code
//
// Uses Preact 11.3.0 (MIT, vendor/LICENSE-preact.txt) and htm 3.1.1
// (Apache-2.0, vendor/LICENSE-htm.txt). Both are unmodified copies from npm.
import { Component, h, render } from './vendor/preact.mjs';
import htm from './vendor/htm.module.js';

const html = htm.bind(h);
const still = matchMedia('(prefers-reduced-motion: reduce)');

const ASK = 'make this page better';
const LINES = 4; // the lines that follow the request
const DONE = ASK.length + LINES;

// One number drives the whole session: first the request is typed a character
// at a time, then the remaining lines appear one by one.
class Terminal extends Component {
  constructor() {
    super();
    this.state = { tick: still.matches ? DONE : 0 };
    this.replay = this.replay.bind(this);
  }

  componentDidMount() {
    this.step();
  }

  componentWillUnmount() {
    clearTimeout(this.timer);
  }

  step() {
    clearTimeout(this.timer);
    const { tick } = this.state;
    if (tick >= DONE) return;
    const delay = tick === 0 ? 700 : tick < ASK.length ? 55 : 480;
    this.timer = setTimeout(() => this.setState({ tick: tick + 1 }, () => this.step()), delay);
  }

  replay() {
    this.setState({ tick: 0 }, () => this.step());
  }

  render(props, { tick }) {
    const typed = Math.min(tick, ASK.length);
    const shown = tick - ASK.length;
    const line = (n, cls) => [cls, shown < n && 'wait'].filter(Boolean).join(' ') || undefined;
    const cursor = html`<span class="cursor"></span>`;
    return html`
      <div class="term-bar">
        <i aria-hidden="true"></i><i aria-hidden="true"></i><i aria-hidden="true"></i>
        <b aria-hidden="true">haohmaru.com</b>
        ${!still.matches && html`<button type="button" onClick=${this.replay}>Replay</button>`}
      </div>
      <div role="img" aria-label=${props.label}>
        <div class="term-body" aria-hidden="true">
          <p class="term-name"><svg><use href="#burst" /></svg>Claude Code</p>
          <p class="ask">
            ${'> '}${ASK.slice(0, typed)}${typed < ASK.length && cursor}<span class="wait">${ASK.slice(typed)}</span>
          </p>
          <p class=${line(1)}><span class="co">●</span> Edit index.html <span class="dim">(+1 −1)</span></p>
          <p class=${line(2)}><span class="co">●</span> Check at phone and desktop sizes</p>
          <p class=${line(3, 'ok')}>✓ Approved by a person</p>
          <p class=${line(4, 'dim')}>${'> '}${cursor}</p>
        </div>
      </div>
    `;
  }
}

// The file names this page asked the browser for, as the browser recorded them.
function loaded(pattern) {
  const paths = performance.getEntriesByType('resource').map((entry) => new URL(entry.name).pathname);
  return new Set(paths.filter((path) => pattern.test(path))).size;
}

// Starts from the numbers written in the HTML and replaces them with a count
// once everything has arrived. If the browser reports nothing, they stay.
class Stats extends Component {
  constructor(props) {
    super(props);
    this.state = { items: props.items, counted: false };
  }

  async componentDidMount() {
    if (document.readyState !== 'complete') {
      await new Promise((done) => addEventListener('load', done, { once: true }));
    }
    await document.fonts.ready;
    const counts = { scripts: loaded(/\.m?js$/), 'web fonts': loaded(/\.woff2$/) };
    if (!counts.scripts) return;
    this.setState(({ items }) => ({
      items: items.map(([name, value]) => [name, name in counts ? counts[name] : value]),
      counted: true,
    }));
  }

  render(props, { items, counted }) {
    return html`
      <dl class="stat">
        ${items.map(([name, value]) => html`<div key=${name}><dt>${name}</dt><dd>${value}</dd></div>`)}
      </dl>
      ${counted && html`<p class="note counted">Scripts and fonts counted by this page, in your browser, just now.</p>`}
    `;
  }
}

function mount(id, view) {
  const root = document.getElementById(id);
  if (!root) return;
  const vnode = view(root);
  root.textContent = '';
  render(vnode, root);
}

mount('term', (root) => html`<${Terminal} label=${root.querySelector('[role=img]').getAttribute('aria-label')} />`);
mount('made-of', (root) => {
  const items = [...root.querySelectorAll('.stat div')].map((div) => [
    div.querySelector('dt').textContent,
    div.querySelector('dd').textContent,
  ]);
  return html`<${Stats} items=${items} />`;
});
