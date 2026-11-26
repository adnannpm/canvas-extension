# Canvas autocomplete

Approved direction: keep the existing snippet pack and add a VS Code completion provider for JavaScript and JSX. Supply Canvas 2D completions after a dot without changing user code or requiring JSDoc. Resolve simple declarations and aliases in the current file using the TypeScript parser and lexical symbols; recognize DOM lookup/creation and literal `getContext('2d')`. Do not guess from variable names. Unrecognized bindings fall back to standard VS Code IntelliSense. Offer documented methods with parameter tab stops and plain property names. No cross-file inference or arbitrary type analysis.

Verify known receivers, incomplete property access, aliases, lexical shadowing and negative cases with Node tests; then build and validate the VSIX. A JSDoc-only approach was rejected because it requires edits to existing declarations.
