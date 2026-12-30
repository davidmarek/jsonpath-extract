'use strict';

import * as fs from 'fs';
import * as path from 'path';
import Mocha = require('mocha');

// Called by VS Code inside the extension host.
export function run(): Promise<void> {
    const mocha = new Mocha({ ui: 'bdd', color: true });
    fs.readdirSync(__dirname)
        .filter(file => file.endsWith('.test.js'))
        .forEach(file => mocha.addFile(path.join(__dirname, file)));

    return new Promise((resolve, reject) => {
        mocha.run(failures => failures > 0 ? reject(new Error(`${failures} tests failed.`)) : resolve());
    });
}
