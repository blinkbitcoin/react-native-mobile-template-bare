/** What kind of build this is, as the launch flow checks: Debug or Release. */
export function buildKind(development: boolean): string {
  return development ? 'Development build' : 'Release build';
}
