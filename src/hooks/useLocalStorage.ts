import { useState, useEffect } from "react";
import { ZodType } from "zod";

export function useLocalStorage<T>(
  key: string,
  schema: ZodType<T>,
  initialValue: T
) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (!item) return initialValue;

      const parsed = JSON.parse(item);
      const result = schema.safeParse(parsed);
      if (result.success) {
        return result.data;
      } else {
        console.warn(`Validation failed for localStorage key "${key}"`, result.error);
        return initialValue;
      }
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}
