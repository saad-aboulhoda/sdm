import 'reflect-metadata';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueueManagerImpl } from './queue-manager.impl';
import { DownloadItem } from '../../../shared/types';
import { IHistoryStore } from '../../database/history-store.interface';

// vi.mock calls are hoisted above imports, so the fake engine lives in vi.hoisted.
const { engines, FakeEngine } = vi.hoisted(() => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { EventEmitter } = require('events') as typeof import('events');
  const engines: InstanceType<typeof FakeEngine>[] = [];
  class FakeEngine extends EventEmitter {
    started = false;
    paused = false;
    constructor(public id: string, public url: string, public filePath: string, public threads: number) {
      super();
      engines.push(this);
    }
    setSpeedLimit() {}
    start() { this.started = true; }
    pause() { this.paused = true; }
    }
  return { engines, FakeEngine };
});

vi.mock('./download-engine.impl', () => ({ DownloadEngineImpl: FakeEngine }));
vi.mock('../../main.utils', () => ({ getAvailablePath: (p: string) => p }));

function storeWith(downloads: Partial<DownloadItem>[] = [], maxConcurrent = 2): IHistoryStore {
  let saved = downloads as DownloadItem[];
  return {
    getDownloads: () => saved,
    saveDownloads: (d: DownloadItem[]) => { saved = d; },
    getSettings: () => ({ maxConcurrent, threads: 4, speedLimit: 0 }),
  } as unknown as IHistoryStore;
}

describe('QueueManagerImpl', () => {
  beforeEach(() => { engines.length = 0; });

  it('pauses downloads that were active when the app closed', () => {
    const queue = new QueueManagerImpl(storeWith([
      { id: 'a', status: 'Downloading' },
      { id: 'b', status: 'Pending' },
      { id: 'c', status: 'Completed' },
    ]));
    expect(queue.getDownloads().map(d => d.status)).toEqual(['Paused', 'Paused', 'Completed']);
    expect(engines).toHaveLength(0); // nothing auto-starts after a restart
  });

  it('never runs more downloads than maxConcurrent', () => {
    const queue = new QueueManagerImpl(storeWith([], 2));
    for (let i = 0; i < 5; i++) queue.addDownload(`http://x/${i}`, `/tmp/${i}.bin`, 'other', 100, true);

    expect(engines.filter(e => e.started)).toHaveLength(2);
    expect(queue.getDownloads().filter(d => d.status === 'Pending')).toHaveLength(3);
  });

  it('starts the next pending download when one completes', () => {
    const queue = new QueueManagerImpl(storeWith([], 1));
    queue.addDownload('http://x/1', '/tmp/1.bin', 'other', 100, true);
    queue.addDownload('http://x/2', '/tmp/2.bin', 'other', 100, true);
    expect(engines).toHaveLength(1);

    engines[0].emit('status', 'Completed');

    expect(engines).toHaveLength(2);
    expect(engines[1].url).toBe('http://x/2');
    expect(queue.getDownloads()[0]).toMatchObject({ status: 'Completed', percent: 100 });
  });

  it('gives every download a unique id, even when added in the same millisecond', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000);
    const queue = new QueueManagerImpl(storeWith());
    const a = queue.addDownload('http://x/a', '/tmp/a', 'other', 1, false);
    const b = queue.addDownload('http://x/b', '/tmp/b', 'other', 1, false);
    expect(a.id).not.toBe(b.id);
    vi.restoreAllMocks();
  });

  it('pausing an active download frees its slot for the next one', () => {
    const queue = new QueueManagerImpl(storeWith([], 1));
    const first = queue.addDownload('http://x/1', '/tmp/1.bin', 'other', 100, true);
    queue.addDownload('http://x/2', '/tmp/2.bin', 'other', 100, true);

    queue.pauseDownload(first.id);

    expect(engines[0].paused).toBe(true);
    expect(engines).toHaveLength(2);
    expect(queue.getDownloads().find(d => d.id === first.id)?.status).toBe('Paused');
  });
});
