import React, { memo, useMemo } from 'react';
import { Scope, ScopeContextValue } from '../types/scope';

/* WithStore组件，用于隔离状态，内部消费scope上的store实例 */
export interface WithStoreProps extends React.PropsWithChildren<{
  scope: Scope;
}> {}

export const WithStore = memo<WithStoreProps>(({children, scope }) => {
  const ScopeProvider = scope.contextValue.Provider;
  const storeRef = useMemo(() => {
    return new ScopeContextValue();
  }, [])

  return <ScopeProvider value={storeRef}>{children}</ScopeProvider>;
})

/**
 * @function
 * @description 便捷创建scope实例，包裹传入组件
 * @param { React.FC } component 需要包裹的组件
 * @param { { scope: Scope } } options scope实例的配置项
 * @returns { React.FC } 包裹后的组件
*/
export const withStore = <P extends object>(
  Component: React.FC<P>,
  options: { scope: Scope }
) => {
  return memo((props: P) => (
    <WithStore scope={options.scope}>
      <Component {...props} />
    </WithStore>
  ));
};
