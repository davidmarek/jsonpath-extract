// The parser @davidmarek/jsonpath uses internally: esprima patched to accept '@' as an identifier.
declare module '@davidmarek/jsonpath/lib/aesprim' {
    export function parse(source: string): { body: any[] };
}
