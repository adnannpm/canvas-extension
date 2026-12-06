const vscode = require('vscode');
const { completionsAt, valueCompletionsAt } = require('./completion.cjs');

const LANGUAGES = ['javascript', 'javascriptreact', 'typescript', 'typescriptreact', 'html'];

function activate(context) {
  const selector = LANGUAGES.map((language) => ({ language }));

  context.subscriptions.push(
    vscode.languages.registerCompletionItemProvider(
      selector,
      {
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

          return completionsAt(text, offset, document.languageId).map((member, index) => {
            const kind = member.method ? vscode.CompletionItemKind.Method : vscode.CompletionItemKind.Property;
            const item = new vscode.CompletionItem(member.name, kind);
            item.detail = member.detail;
            item.documentation = member.documentation;
            item.sortText = `0_${String(index).padStart(3, '0')}_${member.name}`;
            item.insertText = member.method && !hasArguments ? new vscode.SnippetString(member.insert) : member.name;
            item.range = { inserting: new vscode.Range(start, position), replacing: new vscode.Range(start, end) };
            return item;
          });
        },
      },
      '.'
    ),
    vscode.languages.registerCompletionItemProvider(
      selector,
      {
        provideCompletionItems(document, position, token) {
          if (token.isCancellationRequested) return;
          const text = document.getText();
          const offset = document.offsetAt(position);
          const before = text.slice(document.offsetAt(new vscode.Position(position.line, 0)), offset);
          const match = /=\s*(['"])([\w-]*)$/.exec(before);
          if (!match) return;

          const suffix = /^[\w-]*/.exec(text.slice(offset))[0];
          const start = position.translate(0, -match[2].length);
          const end = position.translate(0, suffix.length);

          return valueCompletionsAt(text, offset, document.languageId).map((entry, index) => {
            const item = new vscode.CompletionItem(entry.name, vscode.CompletionItemKind.EnumMember);
            item.detail = entry.detail;
            item.documentation = entry.documentation;
            item.sortText = `0_${String(index).padStart(3, '0')}_${entry.name}`;
            item.range = { inserting: new vscode.Range(start, position), replacing: new vscode.Range(start, end) };
            return item;
          });
        },
      },
      '"',
      "'"
    )
  );
}

module.exports = { activate };
