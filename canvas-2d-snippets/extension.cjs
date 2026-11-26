const vscode = require('vscode');

function activate(context) {
  const selector = [{ language: 'javascript' }, { language: 'javascriptreact' }];
  context.subscriptions.push(vscode.languages.registerCompletionItemProvider(selector, {
    provideCompletionItems(document, position, token) {
      if (token.isCancellationRequested) return;
      const text = document.getText();
      const offset = document.offsetAt(position);
      const before = text.slice(document.offsetAt(new vscode.Position(position.line, 0)), offset);
      const match = /\.[ \t]*([\w$]*)$/.exec(before);
      if (!match) return;

      const suffix = /^[\w$]*/.exec(text.slice(offset))[0];
      const start = position.translate(0, -match[1].length);
      const end = position.translate(0, suffix.length);
      const hasArguments = /^\s*\(/.test(text.slice(offset + suffix.length));
      const { completionsAt } = require('./completion.cjs');
      return completionsAt(text, offset, document.languageId).map((member) => {
        const kind = member.method ? vscode.CompletionItemKind.Method : vscode.CompletionItemKind.Property;
        const item = new vscode.CompletionItem(member.name, kind);
        item.detail = member.detail;
        item.documentation = member.documentation;
        item.insertText = member.method && !hasArguments ? new vscode.SnippetString(member.insert) : member.name;
        item.range = { inserting: new vscode.Range(start, position), replacing: new vscode.Range(start, end) };
        return item;
      });
    },
  }, '.'));
}

module.exports = { activate };
