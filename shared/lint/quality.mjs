import path from 'node:path';
const POINTER = String.raw`(docs\/[\w./-]+\.md|R\d{4}|ADR[ -]?\d{3,4})`;
const DIRECTIVE = new RegExp(String.raw`^\*?\s*(eslint-(disable|enable)(-next-line|-line)?\b|eslint\s|@ts-(expect-error|ignore|nocheck|check)\b|prettier-ignore\s*$|@vitest-environment\s+\w+\s*$)`);
const SEE = new RegExp(String.raw`^\s*see ${POINTER}(, ${POINTER})*\s*$`);
const REFERENCE = /^\/\s*<reference\s+(path|types|lib)=/;
const LOCKED = /\b(quality\/(no-raw-effects|no-comments)|no-restricted-globals|no-restricted-properties|react-hooks\/(set-state-in-effect|refs|immutability|preserve-manual-memoization|purity|use-memo))\b/;
const unlocks = comment => {
  const directive = comment.value.trim().replace(/^\*\s*/, '').split(/\s-{2,}\s/)[0];
  const disable = directive.match(/^eslint-(disable|enable)(-next-line|-line)?(\s+([\s\S]*))?$/);
  if (disable) return disable[1] === 'disable' && (!disable[4]?.trim() || LOCKED.test(disable[4]));
  return /^eslint\s/.test(directive) && LOCKED.test(directive);
};
const allowed = comment => DIRECTIVE.test(comment.value) || SEE.test(comment.value) || REFERENCE.test(comment.value) || (comment.type === 'Block' && /^\s*global\s/.test(comment.value));

const HEX_OR_FUNCTION = /(^|[\s,(])#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})(?![\w-])|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
const NAMED = new Set('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'.split(' '));
const COLOUR_KEY = /(^colou?r$|Colou?r$|^fill$|^stroke$|^tint$)/;
const keyName = key => (key?.type === 'Identifier' ? key.name : key?.type === 'Literal' ? String(key.value) : key?.type === 'JSXIdentifier' ? key.name : null);
const stringsIn = node => {
  if (!node) return [];
  if (node.type === 'Literal' && typeof node.value === 'string') return [node];
  if (node.type === 'ConditionalExpression') return [...stringsIn(node.consequent), ...stringsIn(node.alternate)];
  if (node.type === 'LogicalExpression') return [...stringsIn(node.left), ...stringsIn(node.right)];
  if (node.type === 'JSXExpressionContainer') return stringsIn(node.expression);
  return [];
};
const namesObject = (node, object) => (node.type === 'Identifier' && node.name === object) || (node.type === 'MemberExpression' && !node.computed && node.property.name === object);
const tokenName = node => (!node.computed ? node.property.name : node.property.type === 'Literal' && typeof node.property.value === 'string' ? node.property.value : null);
const TEXT_KEY = /^(color|textDecorationColor|placeholderTextColor)$/;
const tokensIn = (node, object) => {
  if (!node || typeof node !== 'object') return [];
  if (node.type === 'MemberExpression' && namesObject(node.object, object) && tokenName(node)) return [node];
  if (/Function/.test(node.type)) return [];
  return Object.entries(node).filter(([key]) => key !== 'parent').flatMap(([, child]) => (Array.isArray(child) ? child.flatMap(each => tokensIn(each, object)) : tokensIn(child, object)));
};

const negatesInsideClass = pattern => {
  let inClass = false;
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === '\\') {
      if (inClass && pattern.startsWith('P{', i + 1)) return true;
      i++;
    } else if (pattern[i] === '[') inClass = true;
    else if (pattern[i] === ']') inClass = false;
  }
  return false;
};

const quality = {
  rules: {
    'no-negated-property-in-class': {
      meta: {
        type: 'problem',
        messages: {
          negated: 'The iPhone engine (Hermes) reads \\P{…} inside [ ] wrongly, while Node and the browser read it right: every search in the app crashed on it (#1983). Say what is allowed instead, as (?!ـ)\\p{L} for [^ـ\\P{L}]. [^\\p{L}] is fine.',
        },
      },
      create(context) {
        const check = (node, pattern) => { if (negatesInsideClass(pattern)) context.report({ node, messageId: 'negated' }); };
        return {
          Literal(node) {
            if (node.regex) check(node, node.regex.pattern);
            else if (typeof node.value === 'string') check(node, node.value);
          },
          TemplateLiteral(node) {
            const raw = node.parent.type === 'TaggedTemplateExpression';
            check(node, node.quasis.map(({ value }) => (raw ? value.raw : value.cooked)).join(''));
          },
        };
      },
    },
    'no-comments': {
      meta: {
        type: 'suggestion',
        messages: {
          unlock: 'This rule has no inline exceptions: add a hook in mobile/src/lib/hooks with a test instead. See docs/quality/effects.md.',
          comment: 'No comments (owner, 2026-11-28): say it in code, a test or a lint rule. If a reader needs the reason, write only "see docs/<file>.md" or "see R00xx".',
        },
      },
      create(context) {
        return {
          Program() {
            for (const comment of context.sourceCode.getAllComments()) {
              if (unlocks(comment)) context.report({ loc: comment.loc, messageId: 'unlock' });
              else if (!allowed(comment)) context.report({ loc: comment.loc, messageId: 'comment' });
            }
          },
        };
      },
    },
    'import-boundaries': {
      meta: {
        type: 'problem',
        schema: [{ type: 'object', properties: { root: { type: 'string' }, zones: { type: 'array' } }, required: ['root', 'zones'], additionalProperties: false }],
        messages: { crossed: '{{message}} ({{target}}). See docs/quality/imports.md.' },
      },
      create(context) {
        const { root, zones } = context.options[0];
        const file = path.relative(root, context.filename).split(path.sep).join('/');
        const mine = zones.filter(zone => file.startsWith(zone.from) && !(zone.skip ?? []).some(pattern => new RegExp(pattern).test(file)));
        if (!mine.length) return {};
        const resolve = spec => {
          if (spec.startsWith('.')) return path.relative(root, path.resolve(path.dirname(context.filename), spec)).split(path.sep).join('/');
          if (spec.startsWith('@shared/')) return `shared/${spec.slice(8)}`;
          if (spec.startsWith('@/') && file.startsWith('mobile/')) return `mobile/src/${spec.slice(2)}`;
          if (spec.startsWith('@/')) return `src/${spec.slice(2)}`;
          return null;
        };
        const check = (node, spec) => {
          if (typeof spec !== 'string') return;
          const target = resolve(spec);
          const inside = dir => `${target}/`.startsWith(dir);
          for (const zone of mine) {
            const crossed = target === null
              ? zone.packages === false && !(zone.allowPackages ?? []).includes(spec)
              : (zone.allow ? !zone.allow.some(inside) : false)
                || ((zone.forbid ?? []).some(inside) && !(zone.unless ?? []).some(inside));
            if (crossed) context.report({ node, messageId: 'crossed', data: { message: zone.message, target: spec } });
          }
        };
        return {
          ImportDeclaration: node => check(node.source, node.source.value),
          ExportNamedDeclaration: node => node.source && check(node.source, node.source.value),
          ExportAllDeclaration: node => check(node.source, node.source.value),
          ImportExpression: node => node.source.type === 'Literal' && check(node.source, node.source.value),
          CallExpression: node => node.callee.type === 'Identifier' && node.callee.name === 'require' && node.arguments[0]?.type === 'Literal' && check(node.arguments[0], node.arguments[0].value),
        };
      },
    },
    'palette-colours': {
      meta: {
        type: 'problem',
        schema: [{ type: 'object', properties: { object: { type: 'string' }, text: { type: 'array', items: { type: 'string' } } }, required: ['object', 'text'], additionalProperties: false }],
        messages: {
          literal: 'No colour written in app code (owner, 2026-11-30): use a palette token from @/lib/theme, or add one to lib/palette.ts, where the contrast test checks it. See docs/quality/contrast.md.',
          faded: 'A see-through palette colour made in code is a background the contrast test never sees: add it to lib/palette.ts (a band or a tint) so text on it is checked. See docs/quality/contrast.md.',
          notText: '{{object}}.{{token}} is not a text colour, so the contrast test does not check it as text. Use a text token ({{text}}), or give this token a text role in lib/palette.ts. See docs/quality/contrast.md.',
        },
      },
      create(context) {
        const { object, text } = context.options[0];
        const allowed = new Set(text);
        const literal = (node, value) => { if (HEX_OR_FUNCTION.test(value)) context.report({ node, messageId: 'literal' }); };
        const named = value => { for (const node of stringsIn(value)) if (NAMED.has(node.value.toLowerCase())) context.report({ node, messageId: 'literal' }); };
        const textColour = value => {
          for (const node of tokensIn(value, object)) {
            const token = tokenName(node);
            if (!allowed.has(token)) context.report({ node, messageId: 'notText', data: { object, token, text: text.join(', ') } });
          }
        };
        const faded = value => {
          if (!value) return;
          if (value.type === 'ConditionalExpression') { faded(value.consequent); faded(value.alternate); return; }
          if (value.type === 'LogicalExpression') { faded(value.left); faded(value.right); return; }
          const alpha = /^[0-9a-f]{2}(?![0-9a-z])/i;
          if (value.type === 'BinaryExpression' && value.operator === '+' && tokensIn(value.left, object).length && value.right.type === 'Literal' && alpha.test(String(value.right.value))) context.report({ node: value, messageId: 'faded' });
          if (value.type === 'TemplateLiteral') value.expressions.forEach((expression, i) => {
            if (tokensIn(expression, object).length && alpha.test(value.quasis[i + 1].value.raw)) context.report({ node: value, messageId: 'faded' });
          });
        };
        return {
          Literal: node => typeof node.value === 'string' && literal(node, node.value),
          TemplateElement: node => literal(node, node.value.cooked ?? node.value.raw),

          Property(node) {
            const key = keyName(node.key);
            if (!key || !COLOUR_KEY.test(key)) return;
            named(node.value);
            if (TEXT_KEY.test(key)) textColour(node.value);
            if (TEXT_KEY.test(key) || key === 'backgroundColor') faded(node.value);
          },
          JSXAttribute(node) {
            const key = keyName(node.name);
            if (key && COLOUR_KEY.test(key)) named(node.value);
            if (key === 'placeholderTextColor' && node.value?.type === 'JSXExpressionContainer') textColour(node.value.expression);
          },
        };
      },
    },
    'band-colours': {
      meta: {
        type: 'problem',
        schema: [{ type: 'object', properties: { objects: { type: 'array', items: { type: 'string' } } }, required: ['objects'], additionalProperties: false }],
        messages: {
          band: 'A band colour is read only where bands are drawn (owner, 2026-12-01: adjacent marked words share one band). Hand AyahWords a kind (mark, lit, chosen, forgot), or take the colour from @/lib/marks (markTone, bandTone, modeTones). See docs/quality/contrast.md.',
        },
      },
      create(context) {
        const objects = new Set(context.options[0].objects);
        const paletteLike = node => (node.type === 'Identifier' && objects.has(node.name))
          || (node.type === 'MemberExpression' && !node.computed && objects.has(node.property.name))
          || (node.type === 'ConditionalExpression' && (paletteLike(node.consequent) || paletteLike(node.alternate)))
          || (node.type === 'LogicalExpression' && (paletteLike(node.left) || paletteLike(node.right)))
          || (node.type === 'CallExpression' && node.callee.type === 'Identifier' && node.callee.name === 'usePalette');
        const band = name => name === 'bands' || name === 'marks';
        return {
          MemberExpression(node) {
            const name = node.computed ? node.property.type === 'Literal' && String(node.property.value) : node.property.name;
            if (band(name) && paletteLike(node.object)) context.report({ node, messageId: 'band' });
          },
          VariableDeclarator(node) {
            if (node.id.type !== 'ObjectPattern' || !node.init || !paletteLike(node.init)) return;
            node.id.properties.forEach(property => { if (property.type === 'Property' && band(keyName(property.key))) context.report({ node: property, messageId: 'band' }); });
          },
        };
      },
    },
    'no-raw-effects': {
      meta: {
        type: 'problem',
        messages: {
          effect: 'No raw {{name}} in app code (owner, 2026-11-28): derive the value with useMemo, run it in the event handler, read a store with useSyncExternalStore, or use a hook from @/lib/hooks. If none fits, add a hook there with a test. See docs/quality/effects.md.',
        },
      },
      create(context) {
        const EFFECTS = new Set(['useEffect', 'useLayoutEffect', 'useInsertionEffect']);
        const nameOf = callee => (callee.type === 'Identifier' ? callee.name : callee.type === 'MemberExpression' && !callee.computed ? callee.property.name : null);
        return {
          ImportSpecifier(node) {
            const name = node.imported.name;
            if (EFFECTS.has(name) && node.local.name !== name) context.report({ node, messageId: 'effect', data: { name } });
          },
          CallExpression(node) {
            const name = nameOf(node.callee);
            if (name && EFFECTS.has(name)) context.report({ node: node.callee, messageId: 'effect', data: { name } });
          },
        };
      },
    },
  },
};

export default quality;
