
import { create, type StateCreator } from 'zustand';
import { immer as zustandImmer } from 'zustand/middleware/immer';
import { temporal as zustandUndoable } from 'zundo';

import { MiddlewareListItem } from './types/middleware';
import { AdvancedInitializer, StoreWithFork } from './types/store';
import { setGetHandler } from './middlewares/set-get-handler';
import { Scope } from './types/scope';

/**
 * @function
 * @description 创建store实例
 * @param { AdvancedInitializer<T> } initializer store初始化器
 * @param { MiddlewareListItem[] } middlewares store中间件列表
 * @returns { StoreWithFork<T> } store实例
*/
export const createStore = <T>(
  initializer: AdvancedInitializer<T>,
  middlewares?: MiddlewareListItem[]
): StoreWithFork<T> => {
  // 处理中间件
  const createWithMiddlewares = (init: StateCreator<T> | T) => {
    return create<T>()(
      [
        { middleware: zustandImmer },
        { middleware: zustandUndoable },
        { middleware: setGetHandler },
        ...(Array.isArray(middlewares) ? middlewares : [])
      ].reduce(
        (temp, cur) => (cur?.options ? (cur.middleware)(temp, cur.options) : cur.middleware(temp, undefined)),
        (typeof init === 'function' ? init : () => init) as StateCreator<T>
      )
    ) as StoreWithFork<T>;
  }
    
  // 创建store实例
  const targetStore = createWithMiddlewares(initializer as StateCreator<T> | T);

  // 添加
  targetStore.zustandForkStore = () => createStore<T>(initializer, middlewares)

  // 添加resetState方法
  targetStore.resetState = () => {
    targetStore.setState(targetStore.getInitialState(), true);
  };

  return targetStore;
};

/**
 * @function
 * @description 创建scope实例
 * @returns { Scope } scope实例
*/
export const createScope = () => {
  return new Scope();
}
export const ROOT_SCOPE = createScope(); // 根scope实例
