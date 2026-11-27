import type { ReadableStreamReadResult } from "node:stream/web";
import { IllegalArgumentException } from "./error.ts";

export class DownloadResult {
    public readonly bytes: number;
    public readonly elapsedMs: number;
    constructor(bytes: number, elapsedMs: number) {
        if (bytes <= 0 || elapsedMs < 0) {
            throw new IllegalArgumentException(`Invalid arguments passed: bytes=${bytes}, elapsed=${elapsedMs}`)
        }
        this.bytes = bytes;
        this.elapsedMs = elapsedMs;
    }
}

export class DownloadResultAggregator {
    private static BYTES_PER_MIB = 1024 ** 2;
    private static MS_PER_SEC = 1000;

    private readonly list: DownloadResult[];
    private totalBytes: number;
    private totalMs: number;

    constructor() {
        this.list = [];
        this.totalBytes = 0;
        this.totalMs = 0;
    }
    add(value: DownloadResult): void {
        this.list.push(value);
        this.totalBytes += value.bytes;
        this.totalMs += value.elapsedMs;
    }

    getTotalMs(): number {
        return this.totalMs;
    }
    getTotalBytes(): number {
        return this.totalBytes;
    }
    getAvgTimePerRequest(): number {
        return this.totalMs / this.list.length;
    }
    getAvgMiBPerSecond(): number {
        const totalMiB = (this.totalBytes / DownloadResultAggregator.BYTES_PER_MIB);
        const totalSec = (this.totalMs / DownloadResultAggregator.MS_PER_SEC);

        return totalMiB / totalSec;
    }
}

export async function download(url: URL): Promise<DownloadResult> {
    const start = performance.now();
    const response = await fetch(url);

    if (!response.ok) {
        await response.body?.cancel();
        throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }

    let bytes = 0;
    const reader = response.body?.getReader();
    if (!reader) {
        throw new TypeError("There's no body in the target URL");
    }

    try {
        let chunk: ReadableStreamReadResult<Uint8Array>;
        while (!(chunk = await reader.read()).done) {
            bytes += chunk.value.byteLength;
        }
    } finally {
        reader.releaseLock();
    }

    return { bytes, elapsedMs: performance.now() - start };
}