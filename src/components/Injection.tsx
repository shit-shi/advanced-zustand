import React, { useMemo, memo } from 'react';

import { createScope } from '../api';
import { useStore, useScopeStore, useSetStore } from '../hooks';
import type { StoreWithFork } from '../types/store';
import { Scope } from '../types/scope';
import { withStore } from './WithStore';

export class InjectToken {
  /** 唯一ID（目前仅作为key名使用） */
  key = Symbol('InjectToken');

  constructor(public debugName?: string) {}
}

type UseInjectOptions<T> = {
  /** 注入值为undefined时，使用该默认值 */
  default?: T;
};

export interface UseInject<S> {
  /** 通过token获取依赖注入的值 */
  <T>(token: InjectToken, options?: UseInjectOptions<T>): T;
  /** 通过某几个key名获取依赖注入的值，以键值对形式返回 */
  <K extends keyof S>(propNames: K[], options?: UseInjectOptions<Pick<S, K>>): Pick<S, K>;
  /** 通过单个key名获取依赖注入的值 */
  <K extends keyof S, R = S[K]>(propName: K, options?: UseInjectOptions<R>): R;
  /** 通过selector筛选想要的依赖注入值 */
  <R>(selector: (state: S) => R, options?: UseInjectOptions<R>): R;
}

/** 兼容Token的selector */
function compatSelector(selector: InjectToken | any) {
  if (selector instanceof InjectToken) {
    return (state: any) => state[selector.key];
  }
  return selector;
}

/**
 * @function
 * @description 创建一个依赖注入管理器
 * @param options.scopeName 用于DEBUG的scope名称
 * @returns {
 *   InjectProvider: React.FC<{ injects: any }>, // 依赖注入 Provider，默认继承父级scope
 *   useInject: UseInject, // 依赖注入 Hook
 *   injectsSlice: Slice, // 依赖注入器的slice
 *   injectScope: Scope, // 该注入器所在 scope
 * }
 */
export function makeInjection<S>(injectStore: StoreWithFork<S>) {
  const scope = createScope();

  /**
   * 通过子Provider方式拿到父scope，并实现监听合并
   */
  const InnerInjectProvider = withStore(
    memo<React.PropsWithChildren<{ parentInjects: any; injects: any }>>(({ children, parentInjects, injects: inputInjects }) => {
      const setInjects = useSetStore(scope, injectStore);
      useMemo(() => {
        // 若只有一层scope（即父级和本级相同），则直接设置即可
        // 若有两层scope，则需要合并
        const mergedInjects = parentInjects === inputInjects ? inputInjects : { ...parentInjects, ...inputInjects };
        setInjects(mergedInjects);
      }, [inputInjects, parentInjects, setInjects]);
      return children as any;
    }),
    { scope },
  );

  /**
   * 依赖注入 Provider，默认继承父级scope
   */
  const InjectProvider: React.FC<React.PropsWithChildren<{ injects: Partial<S> }>> = memo(({ children, injects }) => {
    const parentInjects = useStore(scope, injectStore, state => ({ ...state }));
    return (
      <InnerInjectProvider parentInjects={parentInjects} injects={injects}>
        {children}
      </InnerInjectProvider>
    );
  });

  /**
   * 获取依赖注入的值
   * @param selector 同 useStore 的 selector
   * @param opts
   * @returns
   */
  const useInject: UseInject<S> = (selector: any, opts: any) => {
    const selected = useStore(scope, injectStore, compatSelector(selector));
    const finalValue = useMemo(() => {
      if (selected === undefined) {
        return opts?.default;
      }
      return selected;
    }, [opts?.default, selected]);

    return finalValue;
  };

  return [InjectProvider, useInject, injectStore, scope] as const;
}
