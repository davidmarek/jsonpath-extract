'use strict';

import * as aesprim from '@davidmarek/jsonpath/lib/aesprim';

/**
 * Filter and script expressions are evaluated by static-eval, which is not a sandbox: crafted expressions can
 * execute arbitrary code. Queries can come from workspace settings, so only a safe subset of JavaScript is allowed.
 *
 * Functions, object literals and calls to anything except the methods below must stay forbidden, each of them
 * is enough to reach the Function constructor.
 */
const allowedMethods = new Set([
    'charAt', 'endsWith', 'includes', 'indexOf', 'join', 'lastIndexOf', 'match', 'search', 'slice', 'split',
    'startsWith', 'substr', 'substring', 'test', 'toLowerCase', 'toString', 'toUpperCase', 'trim'
]);

const numericOperators = new Set(['-', '*', '/', '%', '|', '&', '^']);

// jsonpath refuses to query these keys, it throws an error to prevent prototype pollution.
const forbiddenKeys = new Set(['__proto__', 'constructor', 'prototype']);

/** Checks all filter and script expressions in a path parsed by jsonpath. */
export function isSafePath(components: any[]): boolean {
    return components.every(component => {
        const { type, value } = component.expression;
        if (Array.isArray(value)) {
            return isSafePath(value);
        }

        // The slices have to match how jsonpath extracts the source before evaluating it.
        switch (type) {
            case 'identifier':
            case 'string_literal':
                return !forbiddenKeys.has(value);
            case 'filter_expression':
                return isSafeExpression(parseExpression(value.slice(2, -1)));
            case 'script_expression':
                const expression = parseExpression(value.slice(1, -1));
                return isNumeric(expression) && isSafeExpression(expression);
            default:
                return true;
        }
    });
}

function parseExpression(source: string): any {
    return aesprim.parse(source).body[0].expression;
}

/**
 * The result of a script expression is inserted into a new path, which is parsed and evaluated again. It has to be
 * a number, otherwise the queried document could provide a malicious expression.
 */
function isNumeric(node: any): boolean {
    switch (node.type) {
        case 'Literal':
            return typeof node.value === 'number';
        case 'UnaryExpression':
            return node.operator === '-' || node.operator === '+' || node.operator === '~';
        case 'BinaryExpression':
            return numericOperators.has(node.operator)
                || (node.operator === '+' && isNumeric(node.left) && isNumeric(node.right));
        default:
            return false;
    }
}

function isSafeExpression(node: any): boolean {
    switch (node.type) {
        case 'Literal':
            return true;
        case 'Identifier':
            return node.name === '@';
        case 'UnaryExpression':
            return isSafeExpression(node.argument);
        case 'BinaryExpression':
        case 'LogicalExpression':
            return isSafeExpression(node.left) && isSafeExpression(node.right);
        case 'ConditionalExpression':
            return isSafeExpression(node.test) && isSafeExpression(node.consequent) && isSafeExpression(node.alternate);
        case 'ArrayExpression':
            return node.elements.every((element: any) => element !== null && isSafeExpression(element));
        case 'MemberExpression':
            return isSafeExpression(node.object) && (!node.computed || isSafeExpression(node.property));
        case 'CallExpression':
            return node.callee.type === 'MemberExpression'
                && !node.callee.computed
                && allowedMethods.has(node.callee.property.name)
                && isSafeExpression(node.callee.object)
                && node.arguments.every(isSafeExpression);
        default:
            return false;
    }
}
