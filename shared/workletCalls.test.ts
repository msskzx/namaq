import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..');
const APP = join(ROOT, 'mobile');
const HOOKS = new Set(['useAnimatedStyle', 'useDerivedValue', 'useAnimatedProps', 'useFrameCallback', 'useAnimatedReaction', 'useAnimatedScrollHandler', 'runOnUI', 'scheduleOnUI']);
const FINISHERS = new Set(['withTiming', 'withSpring', 'withDecay', 'withRepeat', 'withSequence', 'withDelay']);
const GESTURE_STEPS = new Set(['onBegin', 'onStart', 'onUpdate', 'onChange', 'onEnd', 'onFinalize', 'onTouchesDown', 'onTouchesMove', 'onTouchesUp', 'onTouchesCancelled']);
const TO_JS = new Set(['runOnJS', 'scheduleOnRN']);
const MENTIONS = /'worklet'|useAnimatedStyle|useDerivedValue|useAnimatedProps|useFrameCallback|useAnimatedReaction|useAnimatedScrollHandler|runOnUI|scheduleOnUI|withTiming|withSpring|withDecay|Gesture\./;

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

const startsAtGesture = (node: ts.Expression): boolean => {
  if (ts.isIdentifier(node)) return node.text === 'Gesture';
  if (ts.isPropertyAccessExpression(node)) return startsAtGesture(node.expression);
  if (ts.isCallExpression(node)) return startsAtGesture(node.expression);
  return false;
};

const runsOnJs = (chain: ts.Expression): boolean => {
  if (ts.isCallExpression(chain)) {
    const callee = chain.expression;
    if (ts.isPropertyAccessExpression(callee) && callee.name.text === 'runOnJS' && chain.arguments[0]?.kind === ts.SyntaxKind.TrueKeyword) return true;
    return runsOnJs(callee);
  }
  return ts.isPropertyAccessExpression(chain) && runsOnJs(chain.expression);
};

const hookCallback = (node: ts.Node) => {
  const call = node.parent;
  if (!call || !ts.isCallExpression(call)) return false;
  const at = call.arguments.indexOf(node as ts.Expression);
  if (at < 0) return false;
  const callee = call.expression;
  if (ts.isIdentifier(callee) && HOOKS.has(callee.text)) return at === 0 || (callee.text === 'useAnimatedReaction' && at === 1);
  if (ts.isIdentifier(callee) && FINISHERS.has(callee.text)) return at === call.arguments.length - 1;
  if (ts.isPropertyAccessExpression(callee) && GESTURE_STEPS.has(callee.name.text)) {
    let chain: ts.Node = call;
    while (chain.parent && (ts.isPropertyAccessExpression(chain.parent) || (ts.isCallExpression(chain.parent) && chain.parent.expression === chain))) chain = chain.parent;
    return startsAtGesture(callee.expression) && !runsOnJs(chain as ts.Expression);
  }
  return false;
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
  const roots = [...walk(join(APP, 'src')), ...walk(join(ROOT, 'shared'))].filter(file => MENTIONS.test(readFileSync(file, 'utf8')));
  const program = ts.createProgram(roots, { ...config!.options, noEmit: true });
  const checker = program.getTypeChecker();
  const found: string[] = [];
  for (const file of roots) {
    const tree = program.getSourceFile(file)!;
    const where = (node: ts.Node) => `${file.slice(ROOT.length + 1)}:${tree.getLineAndCharacterOfPosition(node.getStart()).line + 1}`;
    const inside = (worklet: ts.Node) => {
      const check = (name: ts.Identifier, how: string) => {
        let symbol = checker.getSymbolAtLocation(name);
        if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
        const declaration = symbol?.declarations?.[0];
        const source = declaration?.getSourceFile().fileName ?? '';
        const own = declaration && declaration.pos >= worklet.pos && declaration.end <= worklet.end && source === tree.fileName;
        const target = declaration && functionOf(declaration);
        if (target && !own && !source.includes('node_modules') && !isWorkletBody(target)) found.push(`${where(name)} ${how} ${name.text}`);
        if (target && !own && moduleLevel(worklet) && declaration && ts.isVariableDeclaration(declaration) && source === tree.fileName && declaration.pos > worklet.pos)
          found.push(`${where(name)} ${how} ${name.text} before it is defined`);
      };
      const visit = (node: ts.Node) => {
        if (ts.isCallExpression(node)) {
          if (ts.isIdentifier(node.expression)) check(node.expression, 'calls');
          const toJs = ts.isIdentifier(node.expression) && TO_JS.has(node.expression.text);
          if (!toJs) for (const arg of node.arguments) if (ts.isIdentifier(arg)) check(arg, 'passes');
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
  it('finds no function of ours called or passed on the UI thread without its own worklet directive, in hooks, gesture steps, animation finish callbacks, runOnUI and shared/', () => {
    expect(plainCallsInWorklets(), 'A plain function called or passed (as to map) inside a worklet crashes the app on iOS: add the worklet directive to it. A module-level worklet captures what it calls when it is defined, so define the callee above it.').toEqual([]);
  });
});
