type LoadingState = {
  pending: number;
  total: number;
  allDone: boolean;
};

type Listener = (state: LoadingState) => void;

const activeTasks = new Set<string>();
let totalTasks = 0;
const listeners = new Set<Listener>();

function notify() {
  const state: LoadingState = {
    pending: activeTasks.size,
    total: totalTasks,
    allDone: activeTasks.size === 0,
  };
  listeners.forEach((fn) => fn(state));
}

export function registerLoadingTask(id: string): () => void {
  if (!activeTasks.has(id)) {
    activeTasks.add(id);
    totalTasks += 1;
    notify();
  }

  let finished = false;
  return () => {
    if (finished) return;
    finished = true;
    if (activeTasks.delete(id)) {
      notify();
    }
  };
}

export function getLoadingState(): LoadingState {
  return {
    pending: activeTasks.size,
    total: totalTasks,
    allDone: activeTasks.size === 0,
  };
}

export function subscribeLoadingProgress(listener: Listener): () => void {
  listeners.add(listener);
  listener(getLoadingState());
  return () => {
    listeners.delete(listener);
  };
}
