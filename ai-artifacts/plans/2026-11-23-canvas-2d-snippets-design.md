# Canvas 2D Snippets

The existing site uses native HTML Canvas 2D. Add a standalone VS Code snippet pack in `canvas-2d-snippets/` and leave the site unchanged. The user chose snippets instead of a runtime Quick Reference command.

Use native snippet contributions in HTML and JavaScript, with `canvas-` prefixes and editable tab stops. Include a complete HTML starter, a two-file setup, and composable snippets for drawing, images, animation, pointer input, view transforms, resizing/HiDPI, and PNG export. Document scope, required variables and insertion order in Indonesian. No runtime dependencies or activation code.

- [x] Verify language registration, unique prefixes and default JavaScript syntax with tests that fail before implementation.
- [x] Add the manifest, snippet files and README; run the tests.
- [x] Package as a VSIX and verify its contents.
