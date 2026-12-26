import type { DataSource } from 'typeorm';
import dataSource from '../database/data-source';

/** 開啟連線、執行、關閉；失敗時以非零狀態結束。 */
export function runCli(task: (db: DataSource) => Promise<void>): void {
  const run = async () => {
    try {
      await task(await dataSource.initialize());
    } finally {
      if (dataSource.isInitialized) await dataSource.destroy();
    }
  };
  run().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
