# JSX + 同步通知的迷你信号

## 简介

这个 Demo 是 **`typescript-vite-mini-reactive-sync-notify-counter-demo`**（字符串模板 + 同步 `notify`）的 **JSX 版**：用 TypeScript 的 `react-jsx` 写函数组件，通过项目内的 **`src/jsx-runtime.tsx`** 把 JSX 变成 DOM，不依赖 React。

状态使用 **`createSyncNotifySignal`**：每次 `set` 在内存里改值后**立即**遍历订阅者并执行回调，**不使用** `queueMicrotask`。同一同步阶段里连续两次 `set`，订阅回调会执行**两次**，与微任务批量合并的 JSX 姊妹 Demo 行为不同。

## 快速开始

### 环境要求

Node.js 能运行 npm 即可。

### 运行

```bash
cd typescript-vite-mini-reactive-jsx-sync-notify-counter-demo
npm install
npm run dev
```

构建：

```bash
npm run build
npm run preview
```

## 概念讲解

### 第一部分：和字符串模板同步版的关系

逻辑与 **`typescript-vite-mini-reactive-sync-notify-counter-demo`** 中的 `createSyncNotifySignal` 一致：赋值后调用 `notify()`，无排队。只是把 `innerHTML` + `querySelector` 换成了 JSX 组件与 `render(<App />, root)`。

### 第二部分：和 JSX 微任务批量版的关系

**`typescript-vite-mini-reactive-jsx-microtask-batch-counter-demo`** 使用 `queueMicrotask` 把同一轮里的多次 `set` 合并成微任务阶段**一次**通知。本仓库是同步通知，连续两次 `set` 会**两次**进入 `subscribe`，页面上「订阅回调执行次数」在「+2」按钮上会一次加 2。

### 第三部分：迷你 jsx-runtime

与 JSX 微任务 Demo 共用同一套思路：`jsx` / `jsxs` / `Fragment`、`render` 全在 `src/jsx-runtime.tsx`；`src/jsx-dev-runtime.tsx` 提供 `jsxDEV` 供开发模式使用。详见该姊妹仓库的 README。

## 完整示例

信号与 `subscribe` 里 `paint()` 的写法见 `src/main.tsx`。核心片段：

```typescript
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
```

## 注意事项

本仓库**不是** React；仅为教学用迷你运行时。

若值未变（`Object.is`），`set` 会提前返回，不会 `notify`。

## 完整讲解（中文）

你已经有一个「同步通知、不用微任务」的字符串模板 Demo；这个仓库把**同一条状态规则**搬到 **JSX** 上写界面，方便和另一个「JSX + 微任务批量」的 Demo 对照。

对照时只看一件事就够：点「同一事件里连续 set 两次」时，**同步通知**（本仓库与字符串同步版）里订阅次数会 **一次加 2**；**微任务批量**的 JSX 版里通常 **只加 1**。前者是改一次通知一次，后者是攒到微任务里通知一次。

JSX 只是语法糖，底层仍是自定义的 `jsx` 函数去创建 DOM；和 React 无关。把「同步 notify」和「微任务合并」分开两个仓库，是为了避免和 React 18 自己的批处理概念混在一起——这里讨论的是你自己写的这一小段信号逻辑。
