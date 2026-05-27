import { describe, expect, it } from 'vitest';
import { APIDispatcher } from '../queueService';
import { GlobalTaskStatus, TaskModule, TaskType } from '../../types';

const waitForQueueTick = () => new Promise(resolve => setTimeout(resolve, 0));

const createBlockedTask = () => {
  let release!: () => void;
  const promise = new Promise<void>(resolve => {
    release = resolve;
  });

  return {
    release,
    fn: async (_taskId: string, signal: AbortSignal) => {
      if (signal.aborted) throw new Error('TASK_ABORTED');
      await promise;
      if (signal.aborted) throw new Error('TASK_ABORTED');
      return 'ok';
    }
  };
};

describe('APIDispatcher concurrency', () => {
  it('enforces system lane and module concurrency during the same dispatch pass', async () => {
    const dispatcher = new APIDispatcher();
    let latest: GlobalTaskStatus | null = null;
    const unsubscribe = dispatcher.subscribe(status => {
      latest = status;
    });

    const blocked = Array.from({ length: 4 }, createBlockedTask);
    const promises = blocked.map((task, index) =>
      dispatcher.enqueue('u1', 'RENDERING', 'STORYBOARD', `system-${index}`, task.fn, 'LOW')
    );

    await waitForQueueTick();

    expect(latest?.activeDetails).toHaveLength(2);
    expect(latest?.queuedDetails).toHaveLength(2);

    blocked.forEach(task => task.release());
    await Promise.all(promises);
    unsubscribe();
  });

  it('caps BYOK user lane concurrency at ten active tasks', async () => {
    const dispatcher = new APIDispatcher();
    let latest: GlobalTaskStatus | null = null;
    const unsubscribe = dispatcher.subscribe(status => {
      latest = status;
    });

    const blocked = Array.from({ length: 12 }, createBlockedTask);
    const promises = blocked.map((task, index) =>
      dispatcher.enqueue('u1', 'ANALYSIS', 'SCRIPT', `byok-${index}`, task.fn, 'LOW', undefined, undefined, true)
    );

    await waitForQueueTick();

    expect(latest?.activeDetails).toHaveLength(10);
    expect(latest?.queuedDetails).toHaveLength(2);

    blocked.forEach(task => task.release());
    await Promise.all(promises);
    unsubscribe();
  });

  it('rejects the enqueue promise when an active task is cancelled', async () => {
    const dispatcher = new APIDispatcher();
    let latest: GlobalTaskStatus | null = null;
    dispatcher.subscribe(status => {
      latest = status;
    });
    const blocked = createBlockedTask();

    const taskPromise = dispatcher.enqueue('u1', 'ANALYSIS', 'SCRIPT', 'cancel-me', blocked.fn);
    await waitForQueueTick();

    const activeTaskId = latest?.activeDetails[0]?.id;
    expect(activeTaskId).toBeTruthy();
    dispatcher.cancelTask(activeTaskId!, 'u1');

    await expect(Promise.race([
      taskPromise,
      new Promise((_resolve, reject) => setTimeout(() => reject(new Error('cancel timed out')), 50))
    ])).rejects.toThrow(/TASK_ABORTED|TASK_CANCELLED_BY_USER/);
  });
});
