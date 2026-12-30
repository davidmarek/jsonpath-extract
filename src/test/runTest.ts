'use strict';

import * as path from 'path';

async function main() {
    const { runTests } = await import('@vscode/test-electron');
    await runTests({
        extensionDevelopmentPath: path.resolve(__dirname, '../..'),
        extensionTestsPath: path.resolve(__dirname, 'index'),
        launchArgs: ['--disable-extensions']
    });
}

main().catch(error => {
    console.error(error);
    process.exit(1);
});
