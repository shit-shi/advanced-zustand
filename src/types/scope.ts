import { createContext } from "react";

import { StoreWithFork } from "./store";

/* 绑定在Scope->context->value上的对象 */
export class ScopeContextValue<T = any> {
  // 全局store实例到scope上的scopeStore的映射
  private scopeStoreMap = new Map<StoreWithFork<T>, StoreWithFork<T>>();

  add(store: StoreWithFork<T>, scopeStore: StoreWithFork<T>) {
    this.scopeStoreMap.set(store, scopeStore);
  }

  get(store: StoreWithFork<T>) {
    let scopeStore = this.scopeStoreMap.get(store);
    // 如果scopeStore不存在，则创建一个副本挂到scopeStoreMap
    if (!scopeStore) {
      scopeStore = store.zustandForkStore();
      this.add(store, scopeStore);
    }

    return scopeStore;
  }
}

/* Scope标识类 */
export class Scope {
  // 对应的contextValue
  public contextValue = createContext<ScopeContextValue | null>(null);
}