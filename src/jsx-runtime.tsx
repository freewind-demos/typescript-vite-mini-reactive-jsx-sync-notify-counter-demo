export type FC<P = Record<string, unknown>> = (props: P) => Node;

type Child =
  | string
  | number
  | boolean
  | null
  | undefined
  | Node
  | Child[];

function flattenChildren(ch: unknown): Child[] {
  if (ch === null || ch === undefined || ch === false || ch === true) return [];
  if (Array.isArray(ch)) return ch.flatMap((c) => flattenChildren(c));
  return [ch as Child];
}

function appendChildren(parent: Node, ch: unknown): void {
  for (const c of flattenChildren(ch)) {
    if (typeof c === 'string' || typeof c === 'number') {
      parent.appendChild(document.createTextNode(String(c)));
    } else if (c instanceof Node) {
      parent.appendChild(c);
    }
  }
}

function setDomProps(
  el: HTMLElement,
  props: Record<string, unknown> | null | undefined
): void {
  if (!props) return;
  for (const [k, v] of Object.entries(props)) {
    if (k === 'children' || k === 'key') continue;
    if (k === 'className' && typeof v === 'string') {
      el.className = v;
      continue;
    }
    if (k.startsWith('on') && typeof v === 'function') {
      const name = k.slice(2).toLowerCase();
      el.addEventListener(name, v as EventListener);
      continue;
    }
    if (v === false || v === undefined || v === null) continue;
    if (v === true) {
      el.setAttribute(k, '');
      continue;
    }
    el.setAttribute(k, String(v));
  }
}

function createDom(
  type: string,
  props: Record<string, unknown> | null,
  children: Child[]
): HTMLElement {
  const el = document.createElement(type);
  setDomProps(el, props);
  appendChildren(el, children);
  return el;
}

export function Fragment(props: { children?: unknown }): DocumentFragment {
  const f = document.createDocumentFragment();
  appendChildren(f, props.children);
  return f;
}

function createNode(
  type: string | FC,
  props: Record<string, unknown> | null,
  key?: string | number
): Node {
  const p = props ? { ...props } : {};
  if (key !== undefined) (p as { key?: string | number }).key = key;
  const rawChildren = p.children;
  delete p.children;

  if (typeof type === 'function') {
    return type({ ...p, children: rawChildren });
  }

  const ch = flattenChildren(rawChildren);
  return createDom(type, p, ch);
}

/** TypeScript `react-jsx` 入口（单 child 常用 jsx） */
export function jsx(
  type: string | FC,
  props: Record<string, unknown> | null,
  key?: string | number
): Node {
  return createNode(type, props, key);
}

/** 多子节点时编译器可能用 jsxs，实现与 jsx 相同即可 */
export const jsxs = jsx;

declare global {
  namespace JSX {
    type Element = Node;
    interface IntrinsicElements {
      [name: string]: Record<string, unknown>;
    }
  }
}

export {};

/** 把 JSX 根节点挂到容器（ReactDOM.createRoot 的极简版） */
export function render(node: Node, container: HTMLElement): void {
  container.replaceChildren(node);
}
