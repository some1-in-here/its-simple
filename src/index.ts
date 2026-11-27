import { VanillaArgsAdapter, type CommandArgs } from "./cli.ts";
import { download, DownloadResultAggregator } from "./download.ts";

const REQUEST_COUNT = 10;

async function main(): Promise<void> {
    const args: CommandArgs = new VanillaArgsAdapter();
    const resultsAggregator = new DownloadResultAggregator();

    for (let i = 1; i <= REQUEST_COUNT; i++) {
        try {
            const result = await download(args.getUrl());
            resultsAggregator.add(result);
        } catch (ex) {
            throw new Error(`Request ${i} of ${REQUEST_COUNT} ended up with error`, { cause: ex });
        }
    }

    console.log(`Среднее время запроса: ${resultsAggregator.getAvgTimePerRequest().toFixed(1)} мс`);
    console.log(`Скачано всего: ${resultsAggregator.getTotalBytes()} байт`);
    console.log(`Средняя скорость скачивания: ${resultsAggregator.getAvgMiBPerSecond().toFixed(2)} МиБ/с`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

