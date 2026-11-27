import type { Scope } from "./scope";
import type { AdvancedGetState, AdvancedSetState, AdvancedStoreApi, Equality, StoreWithFork } from "./store";

export interface UseStore {
  <T>(store: StoreWithFork<T>): T;
  <T, R>(store: StoreWithFork<T>, selector: (state: T) => R, equality?: Equality<R>): R;
  <T, K extends keyof T>(store: StoreWithFork<T>, key: K, equality?: Equality<T[K]>): T[K];
  <T, K extends keyof T>(store: StoreWithFork<T>, keys: K[], equality?: Equality<Pick<T, K>>): Pick<T, K>;
  <T>(scope: Scope, store: StoreWithFork<T>): T;
  <T, R>(scope: Scope, store: StoreWithFork<T>, selector: (state: T) => R, equality?: Equality<R>): R;
  <T, K extends keyof T>(scope: Scope, store: StoreWithFork<T>, key: K, equality?: Equality<T[K]>): T[K];
  <T, K extends keyof T>(scope: Scope, store: StoreWithFork<T>, keys: K[], equality?: Equality<Pick<T, K>>): Pick<T, K>;
}

export interface UseSetStore {
  <T>(store: StoreWithFork<T>): AdvancedSetState<T>;
  <T>(scope: Scope, store: StoreWithFork<T>): AdvancedSetState<T>;
}

export interface UseGetStore {
  <T>(store: StoreWithFork<T>): AdvancedGetState<T>;
  <T>(scope: Scope, store: StoreWithFork<T>): AdvancedGetState<T>;
}

export interface UseStateStore {
  <T>(store: StoreWithFork<T>): [T, AdvancedSetState<T>];
  <T, R>(store: StoreWithFork<T>, selector: (state: T) => R, equality?: Equality<R>): [R, AdvancedSetState<T>];
  <T, K extends keyof T>(store: StoreWithFork<T>, key: K, equality?: Equality<T[K]>): [T[K], AdvancedSetState<T>];
  <T, K extends keyof T>(store: StoreWithFork<T>, keys: K[], equality?: Equality<Pick<T, K>>): [Pick<T, K>, AdvancedSetState<T>];
  <T>(scope: Scope, store: StoreWithFork<T>): [T, AdvancedSetState<T>];
  <T, R>(scope: Scope, store: StoreWithFork<T>, selector: (state: T) => R, equality?: Equality<R>): [R, AdvancedSetState<T>];
  <T, K extends keyof T>(scope: Scope, store: StoreWithFork<T>, key: K, equality?: Equality<T[K]>): [T[K], AdvancedSetState<T>];
  <T, K extends keyof T>(scope: Scope, store: StoreWithFork<T>, keys: K[], equality?: Equality<Pick<T, K>>): [Pick<T, K>, AdvancedSetState<T>];
}

export type UseZustandStore = <T>(store: AdvancedStoreApi<T>) => T;
