'use strict';

import * as jp from '@davidmarek/jsonpath';
import { ProcessQueryResultStatus } from './processQueryResultStatus';
import { ProcessQueryResult } from './processQueryResult';
import { isSafePath } from './queryValidator';

export class JsonPathQueryEngine {
    processQuery(query: string, jsonObject: any): ProcessQueryResult {
        if (!this.validateQuery(query)) {
            return new ProcessQueryResult(ProcessQueryResultStatus.InvalidQuery);
        }

        let queryResult: any[];
        try {
            queryResult = jp.query(jsonObject, query);
        } catch (e) {
            return new ProcessQueryResult(ProcessQueryResultStatus.Error, e as any);
        }

        if (queryResult.length === 0) {
            return new ProcessQueryResult(ProcessQueryResultStatus.NoData);
        }

        return new ProcessQueryResult(ProcessQueryResultStatus.Success, queryResult);
    }

    private validateQuery(query: string): boolean {
        try {
            const parsedPath = jp.parse(query);
            return parsedPath !== undefined && parsedPath.length > 0 && isSafePath(parsedPath);
        } catch (e) {
            return false;
        }
    }
}