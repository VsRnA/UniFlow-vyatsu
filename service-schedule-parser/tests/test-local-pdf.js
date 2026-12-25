
import { readFile } from 'node:fs/promises';
import { readTable } from './adapters/scheduleSource/vyatsu/pdf.js';
import { parseTable } from './adapters/scheduleSource/vyatsu/parse.js';
import { parseFilenameDates } from './adapters/scheduleSource/vyatsu/schedule.js';

const [filePath, groupCode, sourceUrl] = process.argv.slice(2);

try {
    if (!filePath || !groupCode || !sourceUrl) {
        throw new Error('Required: filePath, groupCode, sourceUrl');
    }

    const dates = parseFilenameDates(sourceUrl);

    if (!dates) {
        throw new Error('Invalid schedule period');
    }

    const bytes = new Uint8Array(
        await readFile('/app/schedule.pdf')
    );

    const table = await readTable(bytes, groupCode);

    const result = await parseTable(table, {
        groupCode,
        sourceUrl,
        from: dates.from,
        to: dates.to
    });

    console.log(JSON.stringify(result, null, 2));
} catch (error) {
    console.error(error);
    process.exitCode = 1;
}
