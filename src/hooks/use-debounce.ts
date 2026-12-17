import { useEffect, useRef, useState } from "react";

export function useDebounce<T>(value: T, delay: number, onChange?: (value: T) => void): T {
  const [debouncedValue, setDebouncedValue] = useState(value);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    if (Object.is(debouncedValue, value)) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setDebouncedValue(value);
      onChangeRef.current?.(value);
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [debouncedValue, delay, value]);

  return debouncedValue;
}
