import { useCallback, useContext, useEffect, useInsertionEffect, useMemo, useRef } from "react";
import { useStore as useZustandStore } from "zustand";
import type { TemporalState } from "zundo";

import { ROOT_SCOPE } from "./api";
import { getCompatScopeArgs, makeSelector, useShallow } from "./util";
import type { Scope } from "./types/scope";
import type { AdvancedStoreApi, StoreWithFork } from "./types/store";
import type { UseGetStore, UseSetStore, UseStateStore, UseStore, UseZustandStore } from "./types/hooks";

/**
 * @function
 * @description 获取指定scope中的目标实例（不给scope拿全局store实例）
 * @param { StoreWithFork } store 目标实例的key
 * @param { { scope: Scope } } options 指定scope的配置项
 * @returns { StoreWithFork } 指定scope中的目标实例
*/
const useScopeStore = <S>(store: StoreWithFork<S>, options: { scope: Scope }): StoreWithFork<S> => {
  // ROOT_SCOPE实际未挂载任何内容，兜底用
  const scope = useMemo(() => options.scope || ROOT_SCOPE, []);
  // 拿到最近scope对应的contextValue
  const contextValue = useContext(scope.contextValue);
  // ROOT_SCOPE拿不到contextValue，返回store本身
  return (contextValue ? contextValue.get(store) : store);
};

/**
 * @description 创建store
 * 获取某个store的数据
 * 注：selector和equality变化不影响筛选结果（即只会使用第一次传入的selector和equality）
 * @param store store实例
 * @param selector 属性筛选器
 * @param equality 对比函数（用于当selector筛选的结果有变动时，才更新，默认采用shallowEquality浅对比）
 * @returns
 */
export const useStore: UseStore = (...args: any[]) => {
  const [scope, store, selectorOrProp, equality] = getCompatScopeArgs(args);
  const realStore = useScopeStore(store, { scope });

  const selector = makeSelector(selectorOrProp) as (state: any) => any;
  const shallow = useShallow(selector, equality);

  /** 边界场景，如果store不存在，则返回空对象 */
  if (!realStore) {
    return {};
  }
  const state = realStore(shallow);

  return state;
};

/**
 * @description 创建store
 * 获取更新store中数据的方法
 * 注：返回的set方法包含两个参数，第一个参数是想要赋值的store对象，第二个参数为boolean，决定是合并还是替换
 * @param store store实例
 * @returns { (partial: any, replace?: boolean | undefined) => void }
 */
export const useSetStore: UseSetStore = (...args: any[]) => {
  const [scope, store] = getCompatScopeArgs(args);
  const realStore = useScopeStore(store, { scope });

  return realStore.setState;
};

/**
 * @description 创建store
 * 获取store中数据的方法静态方法
 * @param store store实例
 */
export const useGetStore: UseGetStore = (...args: any[]) => {
  const [scope, store] = getCompatScopeArgs(args);
  const realStore = useScopeStore(store, { scope });

  return realStore.getState;
};

/**
 * @description 创建store
 * 获取某个store和更新store中数据的方法
 * 注：返回的set方法包含两个参数，第一个参数是想要赋值的store对象，第二个参数为boolean，决定是合并还是替换
 * @param store store实例
 * @returns { [ { [key: string]: any }, (partial: any, replace?: boolean | undefined) => void ] }
 */
export const useStateStore: UseStateStore = (...args: any[]) => {
  const [scope, store, selectorOrProp, equality] = getCompatScopeArgs(args);
  const realStore = useScopeStore(store, { scope });

  const selector = makeSelector(selectorOrProp) as (state: any) => any;
  const state = realStore(useShallow(selector, equality));

  return [state, realStore.setState] as any;
};

export function useUndoStore<T>(undoStore: AdvancedStoreApi<TemporalState<T>>) {
  const store = (useZustandStore as unknown as UseZustandStore)(undoStore);
  return store;
}
