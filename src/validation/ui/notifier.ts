// src/ui/notifier.ts
export type Notice = {
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  title?: string;
  duration?: number;
  position?: 'top' | 'bottom';
};

type Impl = (n: Notice) => void;

let impl: Impl = () => {
  // Helpful in dev if notify() gets called before setup
  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.warn('[notifier] notify() called before setNotifier()');
  }
};

export const setNotifier = (fn: Impl) => { impl = fn; };

// Provide sane defaults so callers can be terse
export const notify = (n: Notice) =>
  impl({ duration: 2500, position: 'top', ...n });

// (optional for tests)
export const resetNotifierForTests = () => { impl = () => {}; };
