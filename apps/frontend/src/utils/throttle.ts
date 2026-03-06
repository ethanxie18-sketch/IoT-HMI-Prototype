export function throttle<T extends (...args: any[]) => void>(fn: T, wait: number) {
  let lastTime = 0;
  let timer: number | undefined;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    const remaining = wait - (now - lastTime);
    if (remaining <= 0) {
      lastTime = now;
      fn(...args);
      return;
    }
    if (timer) return;
    timer = window.setTimeout(() => {
      lastTime = Date.now();
      timer = undefined;
      fn(...args);
    }, remaining);
  };
}
