import './style.css';
import { render } from './jsx-runtime';

const rootEl = document.querySelector<HTMLDivElement>('#app');
if (!rootEl) throw new Error('#app missing');
const root: HTMLDivElement = rootEl;

/**
 * 「同步通知」信号：与 string-template 同步版相同，set 后立刻 notify，无 queueMicrotask。
 */
function createSyncNotifySignal<T>(initial: T) {
  let value = initial;
  const subs = new Set<() => void>();

  const notify = (): void => {
    subs.forEach((fn) => {
      fn();
    });
  };

  return {
    get: (): T => value,
    set: (next: T | ((prev: T) => T)): void => {
      const v =
        typeof next === 'function' ? (next as (prev: T) => T)(value) : next;
      if (Object.is(v, value)) return;
      value = v as T;
      notify();
    },
    subscribe: (fn: () => void): (() => void) => {
      subs.add(fn);
      fn();
      return () => {
        subs.delete(fn);
      };
    },
  };
}

const count = createSyncNotifySignal(0);
let subscribeRunCount = 0;

function ValueDisplay() {
  return (
    <p className="value" id="value">
      {String(count.get())}
    </p>
  );
}

function MetaRuns() {
  return (
    <p className="meta">
      订阅回调执行次数：<span id="runs">{String(subscribeRunCount)}</span>
    </p>
  );
}

function Actions() {
  return (
    <div className="actions">
      <button
        type="button"
        id="btn-one"
        onClick={() => {
          count.set((c) => c + 1);
        }}
      >
        +1
      </button>
      <button
        type="button"
        id="btn-double"
        onClick={() => {
          count.set((c) => c + 1);
          count.set((c) => c + 1);
        }}
      >
        同一事件里连续 set 两次（+2）
      </button>
    </div>
  );
}

function App() {
  return (
    <>
      <h1>同步通知计数器</h1>
      <p className="tag">JSX · 同步 notify · 迷你 jsx-runtime（非 React）</p>
      <ValueDisplay />
      <MetaRuns />
      <Actions />
      <p className="hint">
        每次 <code>set</code> 改完值后<strong>立刻</strong>通知订阅者，不经过{' '}
        <code>queueMicrotask</code>。同一轮里连续两次 <code>set</code> 会触发<strong>两次</strong>
        订阅回调（「订阅回调执行次数」一次 +2）。
      </p>
    </>
  );
}

function paint() {
  render(<App />, root);
}

count.subscribe(() => {
  subscribeRunCount += 1;
  paint();
});
