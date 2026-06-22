import React, { createContext, useContext, useState } from 'react';

interface CollapseContextValue {
  allCollapsed: boolean;
  toggleAll: () => void;
  expandAll: () => void;
  collapseAll: () => void;
}

const CollapseContext = createContext<CollapseContextValue | null>(null);

/**
 * 折叠状态 Provider
 */
export function CollapseProvider({ children }: { children: React.ReactNode }) {
  const [allCollapsed, setAllCollapsed] = useState(false);

  const toggleAll = () => setAllCollapsed(!allCollapsed);
  const expandAll = () => setAllCollapsed(false);
  const collapseAll = () => setAllCollapsed(true);

  return (
    <CollapseContext.Provider value={{ allCollapsed, toggleAll, expandAll, collapseAll }}>
      {children}
    </CollapseContext.Provider>
  );
}

/**
 * 折叠状态 hook
 */
export function useCollapse() {
  const ctx = useContext(CollapseContext);
  if (!ctx) throw new Error('useCollapse must be used within CollapseProvider');
  return ctx;
}