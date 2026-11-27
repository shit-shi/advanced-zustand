import type { StoreApi } from "zustand";
import type { TemporalState } from "zundo";

/* equality比价函数类型 */
export interface Equality<R = any> {
  (pre: R, next: R): boolean;
}

/* 根据选择器返回值 */
export type Selector<T, R = any> = (keyof T)[] | keyof T | ((state: T) => R);

/* 根据字段名返回值 */
export type SelectReturnValue<T, M> = M extends (keyof T)[] ? Pick<T, M[number]> : M extends keyof T ? T[M] : never;

/* 调整后的setState方法 */
export interface AdvancedSetState<T> {
  <R extends Partial<T> | T>(partial: R | ((state: T) => R | void), replace?: boolean): void;
}

/* 调整后的getState方法 */
export interface AdvancedGetState<T> {
  (): T;
  <K extends keyof T, M extends K[] | K>(keyOrKeys: M): SelectReturnValue<T, M>;
  <R>(selector: Selector<T, R>): R;
}

/* 调整后的storeApi类型 */
export interface AdvancedStoreApi<T> extends Omit<StoreApi<T>, "getState" | "setState"> {
  setState: AdvancedSetState<T>;
  getState: AdvancedGetState<T>;
  resetState: () => void;
}

/* 重写store类型，否则无法对getState进行重新定义 */
type ExtractState<S> = S extends { getInitialState: () => infer S } ? S : never;
interface ReadonlyStoreApi<T> extends Pick<AdvancedStoreApi<T>, 'getState' | 'getInitialState' | 'subscribe'> {}
type UseBoundStore<S extends ReadonlyStoreApi<any>> = {
  (): ExtractState<S>;
  <R>(selector: (state: S) => R): R;
  <R>(selector: (state: S) => R, equalityFn: (pre: R, next: R) => boolean): R;
} & S;
/* 增加fork功能 */
export interface StoreWithFork<T> extends UseBoundStore<AdvancedStoreApi<T>> {
  zustandForkStore: () => StoreWithFork<T>;
  temporal: AdvancedStoreApi<TemporalState<T>>;
}

/* 仅供initializer内部使用 */
export type AdvancedInnerSetState<T> = {
  // store入参仅用来做自动类型推断
  <OT, R extends Partial<OT> | OT>(
    store: StoreWithFork<OT>,
    partial: R | ((state: OT) => R | void),
    replace?: boolean,
  ): void;
} | AdvancedSetState<T>;

/* 仅供initializer内部使用，store入参仅用来做自动类型推断 */
export type AdvancedInnerGetState<T> = {
  <OT>(store: StoreWithFork<OT>): OT;
  <OT, K extends keyof OT, M extends K[] | K>(store: StoreWithFork<OT>, keyOrKeys: M): SelectReturnValue<OT, M>;
  <OT, R>(store: StoreWithFork<OT>, selector: Selector<OT, R>): R;
} | AdvancedGetState<T>;

/* 初始化函数 */
export interface AdvancedInitializer<T> {
  (
    setState?: AdvancedInnerSetState<any>,
    getState?: AdvancedInnerGetState<any>,
    store?: StoreWithFork<any>,
  ): T;
}