import { useRef } from 'react';
import { current, isDraft } from 'immer';
import { createSelectorCreator, weakMapMemoize } from 'reselect';

import type { ComposeFunction } from './types/middleware';
import type { Equality, Selector } from './types/store';
import { Scope } from './types/scope';

/**
 * @function
 * @description 获取兼容带scope写法的参数列表
 * @param
 */
export function getCompatScopeArgs(args: any[]) {
  // 支持第一个参数为可选参数
  const scope = args[0] instanceof Scope ? args[0] : undefined;
  const otherParams = scope ? args.slice(1) : args;
  return [scope, ...otherParams];
}

/**
 * @function
 * @description 构建支持快捷写法的selector
 * @param mixedSelector 支持快捷写法的selector
 * @returns { Selector<T> }
 */
export function makeSelector<T>(mixedSelector?: Selector<T>): Selector<T> {  
  if (typeof mixedSelector === 'function') {
    return mixedSelector;
  }
  
  if (Array.isArray(mixedSelector)) {
    return state => {
      const result = {} as Partial<T>;
      for (const name of mixedSelector) {
        result[name] = state[name];
      }
      return result;
    };
  }

  if (
    typeof mixedSelector === 'string'
    || typeof mixedSelector === 'number'
    || typeof mixedSelector === 'symbol'
  ) {
    return state => state[mixedSelector];
  }

  if (!mixedSelector) {
    return (state: T) => state;
  }

  throw new Error('不支持的selector类型');
}

/**
 * @function
 * @description 组合多个函数
 * @param { ComposeFunction[] } funcs 待组合的函数列表
 * @returns { ComposeFunction }
 */
export function compose(funcs: ComposeFunction[]) {
  if (funcs.length === 0) return (args: any) => args;
  if (funcs.length === 1) return funcs[0];

  return funcs.reduceRight((left, right) => args => left(right(args)));
}

/**
 * @function
 * @description 判断两个对象是否相等
 * @param { T } objA
 * @param { T } objB
 * @returns { boolean } 是否相等
 */
export function shallow<T>(objA: T, objB: T) {
  if (Object.is(objA, objB)) {
    return true;
  }
  if (typeof objA !== 'object' || objA === null || typeof objB !== 'object' || objB === null) {
    return false;
  }

  if (objA instanceof Map && objB instanceof Map) {
    if (objA.size !== objB.size) return false;

    for (const [key, value] of objA) {
      if (!Object.is(value, objB.get(key))) {
        return false;
      }
    }
    return true;
  }

  if (objA instanceof Set && objB instanceof Set) {
    if (objA.size !== objB.size) return false;

    for (const value of objA) {
      if (!objB.has(value)) {
        return false;
      }
    }
    return true;
  }

  const keysA = Object.keys(objA);
  if (keysA.length !== Object.keys(objB).length) {
    return false;
  }
  for (const keyA of keysA) {
    if (
      !Object.prototype.hasOwnProperty.call(objB, keyA as string) ||
      !Object.is(objA[keyA as keyof T], objB[keyA as keyof T])
    ) {
      return false;
    }
  }
  return true;
}

/**
 * @function
 * @description 构建一个selector，返回的结果是shallow equal的
 * @param { (state: T) => R } selector selector函数
 * @param { Equality<R> } equalityFn equal判断函数
 * @returns { (state: T) => R } 处理后的组中selector函数（带equal判断）
 */
export function useShallow<T, R>(selector: (state: T) => R, equalityFn: Equality<R> = shallow): (state: T) => R {
  const prev = useRef<R | undefined>(undefined);

  return state => {
    const next = selector(state);
    const isShallowEqual = prev.current !== undefined && equalityFn(prev.current, next);
    prev.current = isShallowEqual ? (prev.current as R) : next;

    return prev.current;
  };
}

/**
 * 源码地址，版本化selector
 * https://github.com/reduxjs/redux-toolkit/blob/master/packages/toolkit/src/createDraftSafeSelector.ts
 */
const createDraftSafeSelectorCreator: typeof createSelectorCreator = (...args: unknown[]) => {
  const createSelector = (createSelectorCreator as any)(...args);
  const createDraftSafeSelector = Object.assign(
    (...$args: unknown[]) => {
      const selector = createSelector(...$args);
      const wrappedSelector = (value: unknown, ...rest: unknown[]) =>
        selector(isDraft(value) ? current(value) : value, ...rest);
      Object.assign(wrappedSelector, selector);
      return wrappedSelector as any;
    },
    { withTypes: () => createDraftSafeSelector },
  );
  return createDraftSafeSelector;
};

export const createDraftSafeSelector = createDraftSafeSelectorCreator(weakMapMemoize);
