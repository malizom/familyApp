import React, { createContext, useContext, useEffect, useState } from "react";
import { KinshipStore, openPersistentStore } from "@familyapp/kinship-store";
import { asyncStorageAdapter } from "./persistence";

interface StoreContextValue {
  store: KinshipStore | null; // null until loaded from storage
  version: number; // bumps on every mutation to drive re-render
}

const StoreContext = createContext<StoreContextValue>({ store: null, version: 0 });

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<KinshipStore | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};
    openPersistentStore(asyncStorageAdapter).then(({ store }) => {
      if (!active) return;
      setStore(store);
      unsubscribe = store.subscribe(() => setVersion((v) => v + 1));
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return (
    <StoreContext.Provider value={{ store, version }}>{children}</StoreContext.Provider>
  );
}

export function useKinship(): StoreContextValue {
  return useContext(StoreContext);
}
