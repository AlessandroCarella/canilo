/**
 * Auto-generates or updates the Exports section in the README.md for every
 * folder inside src/. Extracts exported names and their JSDoc summaries using
 * the TypeScript compiler API (ts-morph). Content written by humans above
 * the auto-generated marker is never modified.
 *
 * The marker line is:
 *   <!-- auto-generated: do not edit below this line -->
 *
 * For folders with no README.md, a minimal file is created. For folders with
 * an existing README.md that lacks the marker, the generated section is
 * appended at the end.
 *
 * Usage: npx tsx scripts/generate-readme.ts
 */

import {
  Project,
  SyntaxKind,
  type Node,
  type ExportedDeclarations,
} from "ts-morph";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const MARKER = "<!-- auto-generated: do not edit below this line -->";

/** Returns the first line of a JSDoc description, or undefined if no JSDoc. */
function getJsDocSummary(node: Node): string | undefined {
  const getJsDocs = (node as Extract<Node, { getJsDocs?: () => { getDescription(): string }[] }>).getJsDocs;
  if (typeof getJsDocs !== "function") return undefined;
  const docs = getJsDocs.call(node);
  if (!docs.length) return undefined;
  const desc = docs[0].getDescription().trim();
  return desc.split("\n")[0].trim() || undefined;
}

/**
 * Returns a human-readable kind label for an exported declaration node.
 * Handles the common patterns found in this codebase.
 */
function getKindLabel(decl: ExportedDeclarations, name: string): string {
  const kind = decl.getKind();
  if (kind === SyntaxKind.FunctionDeclaration) return "function";
  if (kind === SyntaxKind.ClassDeclaration) return "class";
  if (kind === SyntaxKind.InterfaceDeclaration) return "interface";
  if (kind === SyntaxKind.TypeAliasDeclaration) return "type";
  if (kind === SyntaxKind.EnumDeclaration) return "enum";
  if (kind === SyntaxKind.VariableDeclaration) {
    const varDecl = decl.asKind(SyntaxKind.VariableDeclaration);
    if (varDecl) {
      const initKind = varDecl.getInitializer()?.getKind();
      if (initKind === SyntaxKind.ArrowFunction) return "arrow function";
      if (initKind === SyntaxKind.FunctionExpression) return "function";
    }
    return "constant";
  }
  if (name === "default") return "default export";
  return "export";
}

/** Escape pipe characters in markdown table cells. */
function escapeCell(s: string): string {
  return s.replace(/\|/g, "\\|");
}

/**
 * Builds the auto-generated markdown block listing all exports for a folder.
 * Groups exports by source file and renders a table per file.
 */
function buildGeneratedSection(
  folderPath: string,
  fileExports: Map<string, { name: string; kind: string; summary: string }[]>
): string {
  const lines: string[] = ["## Exports", ""];

  for (const [filePath, exports] of fileExports) {
    const relName = path.relative(folderPath, filePath).replace(/\\/g, "/");
    lines.push(`### \`${relName}\``);
    lines.push("");

    if (exports.length === 0) {
      lines.push("_No public exports._");
    } else {
      lines.push("| Export | Kind | Description |");
      lines.push("| --- | --- | --- |");
      for (const { name, kind, summary } of exports) {
        const desc = summary ? escapeCell(summary) : "_no docstring_";
        lines.push(`| \`${escapeCell(name)}\` | ${kind} | ${desc} |`);
      }
    }
    lines.push("");
  }

  return lines.join("\n");
}

const project = new Project({ skipAddingFilesFromTsConfig: true });
project.addSourceFilesAtPaths([
  path.join(rootDir, "src/**/*.ts"),
  path.join(rootDir, "src/**/*.tsx"),
]);

// Group source files by containing directory
const folderMap = new Map<string, string[]>();
for (const sourceFile of project.getSourceFiles()) {
  const filePath = sourceFile.getFilePath();
  if (filePath.endsWith(".d.ts")) continue;
  const folder = path.dirname(filePath);
  const existing = folderMap.get(folder) ?? [];
  existing.push(filePath);
  folderMap.set(folder, existing);
}

let created = 0;
let updated = 0;

for (const [folder, filePaths] of folderMap) {
  // Build export map: file path → list of { name, kind, summary }
  const fileExports = new Map<string, { name: string; kind: string; summary: string }[]>();

  for (const filePath of filePaths.sort()) {
    const sourceFile = project.getSourceFileOrThrow(filePath);
    const exports: { name: string; kind: string; summary: string }[] = [];

    for (const [name, declarations] of sourceFile.getExportedDeclarations()) {
      for (const decl of declarations) {
        const kind = getKindLabel(decl as ExportedDeclarations, name);

        // For arrow functions stored in variables, JSDoc is on the VariableStatement
        let jsDocNode: Node = decl;
        if (decl.getKind() === SyntaxKind.VariableDeclaration) {
          const parent = decl.getParent()?.getParent(); // VariableDeclarationList → VariableStatement
          if (parent) jsDocNode = parent;
        }

        const summary = getJsDocSummary(jsDocNode) ?? "";
        exports.push({ name, kind, summary });
        break; // Only take the first declaration per export name
      }
    }

    fileExports.set(filePath, exports);
  }

  const generatedSection = buildGeneratedSection(folder, fileExports);
  const readmePath = path.join(folder, "README.md");

  let manualContent = "";
  let fileExistedBefore = false;

  if (fs.existsSync(readmePath)) {
    fileExistedBefore = true;
    const raw = fs.readFileSync(readmePath, "utf-8");
    const markerIdx = raw.indexOf(MARKER);
    if (markerIdx >= 0) {
      manualContent = raw.slice(0, markerIdx).trimEnd();
    } else {
      manualContent = raw.trimEnd();
    }
  } else {
    // New README: create a minimal header using the folder's last segment
    const folderName = path.relative(rootDir, folder).replace(/\\/g, "/");
    manualContent = `# ${folderName}`;
  }

  const newContent = `${manualContent}\n\n${MARKER}\n\n${generatedSection}`;
  fs.writeFileSync(readmePath, newContent, "utf-8");

  const relFolder = path.relative(rootDir, folder).replace(/\\/g, "/");
  if (fileExistedBefore) {
    console.log(`  updated  ${relFolder}/README.md`);
    updated++;
  } else {
    console.log(`  created  ${relFolder}/README.md`);
    created++;
  }
}

console.log(`\nDone: ${created} created, ${updated} updated.`);
