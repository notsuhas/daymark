import { definePlugin, defineRule } from "vite-plus/lint/plugins";

const conventions = defineRule({
  meta: { fixable: "whitespace" },
  create(context) {
    return {
      TSInterfaceDeclaration({ id }) {
        if (!/^I[A-Z]/.test(id.name)) {
          context.report({ node: id, message: "Use IName for interfaces." });
        }
      },
      TSTypeAliasDeclaration({ id }) {
        if (!/^T[A-Z]/.test(id.name)) {
          context.report({ node: id, message: "Use TName for type aliases." });
        }
      },
      ReturnStatement(node) {
        const { parent } = node;
        const statements =
          parent.type === "SwitchCase"
            ? parent.consequent
            : parent.type === "BlockStatement"
              ? parent.body
              : [];
        const previous = statements[statements.indexOf(node) - 1];
        if (!previous) return;

        const gap = context.sourceCode.lines.slice(previous.loc.end.line, node.loc.start.line - 1);
        if (gap.some((line) => !line.trim())) return;

        context.report({
          node,
          message: "Expected a blank line before return.",
          fix: (fixer) =>
            fixer.insertTextBefore(
              node,
              previous.loc.end.line === node.loc.start.line ? "\n\n" : "\n",
            ),
        });
      },
    };
  },
});

export default definePlugin({ meta: { name: "daymark" }, rules: { conventions } });
