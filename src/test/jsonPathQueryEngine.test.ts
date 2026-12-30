'use strict';

import { assert } from 'chai';
import { JsonPathQueryEngine } from '../jsonPathQueryEngine';
import { ProcessQueryResultStatus } from '../processQueryResultStatus';

describe('JsonPathQueryEngine', function () {
    describe('#processQuery()', function () {
        it('should return InvalidQuery when query is invalid', function () {
            const qe = new JsonPathQueryEngine();
            const result = qe.processQuery('$[', {});
            assert.equal(result.status, ProcessQueryResultStatus.InvalidQuery);
            assert.isUndefined(result.result);
        });

        it('should return NoData when no data matched', function () {
            const qe = new JsonPathQueryEngine();
            const result = qe.processQuery('$.A', { B: 1 });
            assert.equal(result.status, ProcessQueryResultStatus.NoData);
            assert.isUndefined(result.result);
        });

        it('should return Success when some data found', function () {
            const qe = new JsonPathQueryEngine();
            const result = qe.processQuery('$.A', { A: 1 });
            assert.equal(result.status, ProcessQueryResultStatus.Success);
        });

        it('should return matched data', function () {
            const qe = new JsonPathQueryEngine();
            const result = qe.processQuery('$.A', { A: 1 });
            assert.deepEqual(result.result, [1]);
        });

        it('should return all matched data', function () {
            const qe = new JsonPathQueryEngine();
            const result = qe.processQuery('$["B","C"][*]', { B: [{ A: 1 }, { A: 2 }, { A: 3 }], C: [{ A: 4 }, { A: 5 }, { A: 6 }] });
            assert.deepEqual(result.result, [{ A: 1 }, { A: 2 }, { A: 3 }, { A: 4 }, { A: 5 }, { A: 6 }]);
        });

        describe('expressions', function () {
            const doc = { a: [{ s: 'xyz', n: 1 }, { s: 'abc', n: 2 }] };

            const supported: [string, any[]][] = [
                ['$.a[?(@.n==1)].s', ['xyz']],
                ['$.a[?(@.n>0 && !(@.s=="abc"))].s', ['xyz']],
                ['$.a[?(@["n"]===2)].s', ['abc']],
                ['$.a[?(@.s.length==3)].n', [1, 2]],
                ['$.a[?(@.s.match(/^x/))].n', [1]],
                ['$.a[?(/^x/.test(@.s))].n', [1]],
                ['$.a[?(@.s.toUpperCase().indexOf("B")>0)].n', [2]],
                ['$.a[?(["abc","def"].includes(@.s))].n', [2]],
                ['$.a[(@.length-1)].n', [2]],
                ['$..a[(@.length-1)].n', [2]],
                ['$.a[0].*~', ['s', 'n']]
            ];
            supported.forEach(([query, expected]) => {
                it(`should support ${query}`, function () {
                    const result = new JsonPathQueryEngine().processQuery(query, doc);
                    assert.equal(result.status, ProcessQueryResultStatus.Success);
                    assert.deepEqual(result.result, expected);
                });
            });

            const payload = 'globalThis.jpePwned=1';
            const unsafe = [
                `$.a[?(({"__proto__":@.s.sub})[["constructor"]]("${payload}")())]`,
                `$..[?(({"__proto__":@.s.sub})[["constructor"]]("${payload}")())]`,
                `$.a[(({"__proto__":@.concat})[["constructor"]]("${payload}")()-1)]`,
                `$.a[0,?(({"__proto__":@.s.sub})[["constructor"]]("${payload}")())]`,
                `$.a[?([1].map(function(f){return f && (${payload})}))]`,
                `$.a[?(@.s.sub.constructor("${payload}")())]`,
                `$.a[?(@.s["sub"]("${payload}"))]`,
                '$.a[?(process)]',
                '$.a[(@.x)]',
                '$.a[(@.x+"")]',
                '$.a[("?(1)")]',
                '$.constructor',
                '$..["__proto__"]',
                '$["a","prototype"]'
            ];
            unsafe.forEach(query => {
                it(`should reject ${query}`, function () {
                    const result = new JsonPathQueryEngine().processQuery(query, doc);
                    assert.equal(result.status, ProcessQueryResultStatus.InvalidQuery);
                    assert.notProperty(globalThis, 'jpePwned');
                });
            });
        });
    });
});