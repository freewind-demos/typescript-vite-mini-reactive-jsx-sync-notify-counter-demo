import { Fragment, jsx } from './jsx-runtime';

export { Fragment };

/** esbuild / TS dev 模式会调用 jsxDEV，行为与 jsx 一致即可 */
export function jsxDEV(
  type: Parameters<typeof jsx>[0],
  props: Parameters<typeof jsx>[1],
  key: Parameters<typeof jsx>[2],
  _isStaticChildren: boolean,
  _source: unknown,
  _self: unknown
): ReturnType<typeof jsx> {
  return jsx(type, props, key);
}
