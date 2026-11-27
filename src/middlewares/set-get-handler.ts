import type { StateCreator } from 'zustand/vanilla';

import type {
  AdvancedGetState,
  AdvancedInitializer,
  AdvancedInnerGetState,
  AdvancedInnerSetState,
  AdvancedSetState,
  Selector,
  StoreWithFork
} from '../types/store';

/* 把对象中的可选属性转换为必填属性 */
type Required<T> = {
  [P in keyof T]-?: T[P];
};

/**
 * @function
 * @description 设置store的setState和getState方法
 * @param { AdvancedInitializer<T> } initializer store初始化器
 * @returns { Required<AdvancedInitializer> } 改造后的store初始化器
*/
export const setGetHandler = <T>(initializer: StateCreator<T>): Required<AdvancedInitializer<T>> => {
  return (set: AdvancedSetState<T>, get: AdvancedGetState<T>, store: StoreWithFork<T>) => {
    type T = ReturnType<typeof initializer>;

    // 重写 setState
    store.setState = (
      ...args: Parameters<AdvancedSetState<T>> | Parameters<AdvancedInnerSetState<T>>
    ) => {
      // 判断在initializer中使用还是store的api调用
      const setParams: Parameters<AdvancedSetState<T>> = (
        (args[0] as StoreWithFork<T>)?.zustandForkStore ? args.slice(1) : args
      ) as Parameters<AdvancedSetState<T>>;
      // 执行setState
      set(...setParams);
    }

    store.getState = (
      ...args: Parameters<AdvancedGetState<T>> | Parameters<AdvancedInnerGetState<T>>
    ) => {
      // 判断在initializer中使用还是store的api调用
      const selector = ((args[0] as StoreWithFork<T>)?.zustandForkStore ? args[1] : args[0]) as Selector<T>;

      const wholeState = get();

      if (typeof selector === 'function') {
        // selector 为函数
        return selector(wholeState);
      } else if (Array.isArray(selector)) {
        return selector.reduce((temp, cur) => {
          temp[cur] = wholeState[cur];
          return temp;
        }, {} as T | Partial<T>);
      } else if (
        typeof selector === 'string'
        || typeof selector === 'number'
        || typeof selector === 'symbol'
      ) {
        return wholeState[selector];
      }

      return wholeState;
    };

    return initializer(store.setState, store.getState, store);
  };
};
