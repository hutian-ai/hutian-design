import { createContext, useContext } from "react";

// The host selects the namespace. Standalone consumers keep their original keys.
export const StoragePrefix = createContext("");

export function useStorageKey(key: string) {
  return useContext(StoragePrefix) + key;
}
