import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..');
const APP = join(ROOT, 'mobile');
const HOOKS = new Set(['useAnimatedStyle', 'useDerivedValue', 'useAnimatedProps', 'useFrameCallback', 'useAnimatedReaction']);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === 'node_modules' || name.startsWith('.') ? [] : walk(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const isWorkletBody = (node: ts.Node) => {
  if (!ts.isFunctionLike(node)) return false;
  const body = (node as ts.FunctionLikeDeclaration).body;
  if (!body || !ts.isBlock(body)) return false;
  const first = body.statements[0];
  return !!first && ts.isExpressionStatement(first) && ts.isStringLiteral(first.expression) && first.expression.text === 'worklet';
};

const hookCallback = (node: ts.Node) => {
  const call = node.parent;
  if (!call || !ts.isCallExpression(call) || !ts.isIdentifier(call.expression) || !HOOKS.has(call.expression.text)) return false;
  const at = call.arguments.indexOf(node as ts.Expression);
  return at === 0 || (call.expression.text === 'useAnimatedReaction' && at === 1);
};

const functionOf = (declaration: ts.Declaration): ts.Node | undefined => {
  if (ts.isFunctionDeclaration(declaration)) return declaration;
  if (ts.isVariableDeclaration(declaration) && declaration.initializer
    && (ts.isArrowFunction(declaration.initializer) || ts.isFunctionExpression(declaration.initializer))) return declaration.initializer;
  return undefined;
};

const moduleLevel = (worklet: ts.Node) => {
  const declaration = worklet.parent;
  return !!declaration && ts.isVariableDeclaration(declaration) && ts.isSourceFile(declaration.parent.parent.parent);
};

function plainCallsInWorklets() {
  const config = ts.getParsedCommandLineOfConfigFile(join(APP, 'tsconfig.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => undefined });
  const roots = walk(join(APP, 'src')).filter(file => /'worklet'|useAnimatedStyle|useDerivedValue|useAnimatedProps|useFrameCallback|useAnimatedReaction/.test(readFileSync(file, 'utf8')));
  const program = ts.createProgram(roots, { ...config!.options, noEmit: true });
  const checker = program.getTypeChecker();
  const found: string[] = [];
  for (const file of roots) {
    const tree = program.getSourceFile(file)!;
    const where = (node: ts.Node) => `${file.slice(ROOT.length + 1)}:${tree.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
    const inside = (worklet: ts.Node) => {
      const visit = (node: ts.Node) => {
        if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
          let symbol = checker.getSymbolAtLocation(node.expression);
          if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
          const declaration = symbol?.declarations?.[0];
          const source = declaration?.getSourceFile().fileName ?? '';
          const own = declaration && declaration.pos >= worklet.pos && declaration.end <= worklet.end && source === tree.fileName;
          const target = declaration && functionOf(declaration);
          if (target && !own && !source.includes('node_modules') && !isWorkletBody(target)) found.push(`${where(node)} calls ${node.expression.text}`);
          if (target && !own && moduleLevel(worklet) && declaration && ts.isVariableDeclaration(declaration) && source === tree.fileName && declaration.pos > worklet.pos)
            found.push(`${where(node)} calls ${node.expression.text} before it is defined`);
        }
        ts.forEachChild(node, visit);
      };
      visit(worklet);
    };
    const scan = (node: ts.Node) => {
      if (ts.isFunctionLike(node) && (isWorkletBody(node) || hookCallback(node))) { inside(node); return; }
      ts.forEachChild(node, scan);
    };
    scan(tree);
  }
  return found;
}

describe('a worklet calls only worklets', () => {
  it('finds no function of ours called on the UI thread without its own worklet directive', () => {
    expect(plainCallsInWorklets(), 'A plain function called inside a worklet crashes the app on iOS: add the worklet directive to it. A module-level worklet captures what it calls when it is defined, so define the callee above it.').toEqual([]);
  });
});
