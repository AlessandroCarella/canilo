/**
 * Scans all .ts and .tsx files in src/ and reports any exported function or
 * React component that is missing a JSDoc comment. Exits with code 1 when
 * violations exist, making it suitable as a CI gate.
 *
 * Output format: [MISSING DOCSTRING] src/path/to/file.tsx → ExportName
 *
 * Usage: npx tsx scripts/check-docstrings.ts
 */

import { Project, SyntaxKind, type Node } from "ts-morph";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const project = new Project({ skipAddingFilesFromTsConfig: true });
project.addSourceFilesAtPaths([
  path.join(rootDir, "src/**/*.ts"),
  path.join(rootDir, "src/**/*.tsx"),
]);

let missing = 0;

for (const sourceFile of project.getSourceFiles()) {
  const filePath = sourceFile.getFilePath();
  if (filePath.endsWith(".d.ts")) continue;

  const relativePath = path.relative(rootDir, filePath).replace(/\\/g, "/");

  for (const [name, declarations] of sourceFile.getExportedDeclarations()) {
    for (const decl of declarations) {
      const kind = decl.getKind();

      if (kind === SyntaxKind.FunctionDeclaration) {
        const jsDocs = (decl as Extract<Node, { getJsDocs?: () => unknown[] }>).getJsDocs?.() ?? [];
        if (jsDocs.length === 0) {
          console.log(`[MISSING DOCSTRING] ${relativePath} → ${name}`);
          missing++;
        }
        continue;
      }

      if (kind === SyntaxKind.VariableDeclaration) {
        const varDecl = decl.asKind(SyntaxKind.VariableDeclaration);
        if (!varDecl) continue;
        const initializer = varDecl.getInitializer();
        const initKind = initializer?.getKind();
        if (
          initKind !== SyntaxKind.ArrowFunction &&
          initKind !== SyntaxKind.FunctionExpression
        ) continue;

        // JSDoc lives on the VariableStatement (grandparent of VariableDeclaration)
        const varStmt = varDecl.getParent()?.getParent();
        const jsDocs = (varStmt as Extract<Node, { getJsDocs?: () => unknown[] }>)?.getJsDocs?.() ?? [];
        if (jsDocs.length === 0) {
          console.log(`[MISSING DOCSTRING] ${relativePath} → ${name}`);
          missing++;
        }
        continue;
      }
    }
  }
}

if (missing > 0) {
  console.error(`\n${missing} missing docstring(s) found. Add JSDoc comments to each listed export.`);
  process.exit(1);
} else {
  console.log("All exported functions and components have JSDoc comments. ✅");
}
