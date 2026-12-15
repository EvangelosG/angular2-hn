import { useCallback, useRef, useState } from 'react';

export interface StorageCodec<T> {
  parse: (raw: string) => T;
  stringify: (value: T) => string;
}

export const jsonCodec: StorageCodec<unknown> = {
  parse: (raw) => JSON.parse(raw),
  stringify: (value) => JSON.stringify(value),
};

export const stringCodec: StorageCodec<string> = {
  parse: (raw) => raw,
  stringify: (value) => value,
};

export function readLocalStorage<T>(key: string, fallback: T, codec: StorageCodec<T>): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? codec.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T | (() => T),
  codec: StorageCodec<T> = jsonCodec as StorageCodec<T>
) {
  const [value, setValue] = useState<T>(() => {
    const fallback = initialValue instanceof Function ? initialValue() : initialValue;
    return readLocalStorage(key, fallback, codec);
  });
  const valueRef = useRef(value);

  const setStoredValue = useCallback(
    (next: T | ((previous: T) => T)) => {
      const resolved = next instanceof Function ? next(valueRef.current) : next;
      valueRef.current = resolved;
      try {
        window.localStorage.setItem(key, codec.stringify(resolved));
      } catch {
        // Storage can be unavailable (private mode, quota); keep the in-memory value.
      }
      setValue(resolved);
    },
    [key, codec]
  );

  return [value, setStoredValue] as const;
}
