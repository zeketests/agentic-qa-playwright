/**
 * Project lint rules that enforce the CLAUDE.md test standards.
 * Loaded by oxlint as a JS plugin (see .oxlintrc.json), so the rules run without typescript-eslint.
 */

const LOCATOR_METHODS = new Set([
  'locator',
  'frameLocator',
  'getByRole',
  'getByText',
  'getByLabel',
  'getByPlaceholder',
  'getByTestId',
  'getByAltText',
  'getByTitle',
]);

const SKIP_MODIFIERS = new Set(['fail', 'fixme', 'skip']);
const JIRA_KEY = /\b[A-Z][A-Z0-9]+-\d+\b/;
const ISSUE_DESCRIPTION = /^[A-Z][A-Z0-9]+-\d+: \S/;

const propName = (member) =>
  member?.type === 'MemberExpression' && !member.computed && member.property.type === 'Identifier'
    ? member.property.name
    : undefined;

const isTestIdentifier = (node) => node?.type === 'Identifier' && node.name === 'test';

/** `test.fail`, `test.fixme`, `test.skip`, also `test.describe.fixme` etc. Returns the modifier name. */
function skipModifier(callee) {
  const name = propName(callee);
  if (!name || !SKIP_MODIFIERS.has(name)) return undefined;
  const object = callee.object;
  if (isTestIdentifier(object)) return name;
  if (propName(object) === 'describe' && isTestIdentifier(object.object)) return name;
  return undefined;
}

/** `test(...)`, `test.only(...)`, `test.fail(...)` etc. called with a test body. */
function isTestDeclaration(node) {
  if (node?.type !== 'CallExpression') return false;
  const { callee } = node;
  const isTestCallee = isTestIdentifier(callee) || (callee.type === 'MemberExpression' && isTestIdentifier(callee.object));
  return isTestCallee && node.arguments.some((a) => a.type === 'ArrowFunctionExpression' || a.type === 'FunctionExpression');
}

/** Resolve an identifier to a top-level `const NAME = { ... }` in the same file. */
function resolveObject(node, program) {
  if (node?.type === 'ObjectExpression') return node;
  if (node?.type !== 'Identifier') return undefined;
  for (const statement of program.body) {
    const declaration = statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement;
    if (declaration?.type !== 'VariableDeclaration') continue;
    for (const declarator of declaration.declarations) {
      if (declarator.id.type === 'Identifier' && declarator.id.name === node.name && declarator.init?.type === 'ObjectExpression') {
        return declarator.init;
      }
    }
  }
  return undefined;
}

const property = (object, key) =>
  object.properties.find((p) => p.type === 'Property' && !p.computed && (p.key.name ?? p.key.value) === key)?.value;

const stringValue = (node) => {
  if (node?.type === 'Literal' && typeof node.value === 'string') return node.value;
  if (node?.type === 'TemplateLiteral') return node.quasis.map((q) => q.value.cooked).join('${}');
  return undefined;
};

/** True when a test details object carries `annotation: { type: 'issue', description: 'KEY-1: reason' }` (or an array with one). */
function hasIssueAnnotation(details, program) {
  const object = resolveObject(details, program);
  if (!object) return false;
  const annotation = property(object, 'annotation');
  const entries = annotation?.type === 'ArrayExpression' ? annotation.elements : [annotation];
  return entries.some((entry) => {
    const resolved = resolveObject(entry, program);
    if (!resolved) return false;
    const type = stringValue(property(resolved, 'type'));
    const description = stringValue(property(resolved, 'description'));
    return type === 'issue' && description !== undefined && ISSUE_DESCRIPTION.test(description);
  });
}

function programOf(node) {
  let current = node;
  while (current.parent) current = current.parent;
  return current;
}

/** Specs and BDD step definitions follow the same locator rule. */
const isSpecFile = (filename) => /[\\/](tests[\\/].*\.spec|steps[\\/].*)\.ts$/.test(filename);

const noLocatorsInSpecs = {
  meta: {
    type: 'problem',
    docs: { description: 'Specs never build locators: expose them from a page object or component.' },
  },
  create(context) {
    if (!isSpecFile(context.filename)) return {};
    return {
      CallExpression(node) {
        const name = propName(node.callee);
        if (name && LOCATOR_METHODS.has(name)) {
          context.report({
            node,
            message: `Specs never build locators (\`${name}\`). Expose the locator from a page object or component in pages/.`,
          });
        }
      },
    };
  },
};

const annotatedSkip = {
  meta: {
    type: 'problem',
    docs: { description: 'test.fail / test.fixme / test.skip need an issue annotation with a Jira key.' },
  },
  create(context) {
    return {
      CallExpression(node) {
        const modifier = skipModifier(node.callee);
        if (!modifier) return;
        const program = programOf(node);
        const hasBody = node.arguments.some((a) => a.type === 'ArrowFunctionExpression' || a.type === 'FunctionExpression');

        if (hasBody) {
          // Declaration form: test.fixme('title', { annotation }, async () => {}).
          if (node.arguments.some((a) => hasIssueAnnotation(a, program))) return;
        } else {
          // In-body form: test.fail() / test.skip(cond, 'KAN-20: reason') inside a test.
          if (node.arguments.some((a) => JIRA_KEY.test(stringValue(a) ?? ''))) return;
          let ancestor = node.parent;
          while (ancestor && !isTestDeclaration(ancestor)) ancestor = ancestor.parent;
          if (ancestor && ancestor.arguments.some((a) => hasIssueAnnotation(a, program))) return;
        }

        context.report({
          node,
          message:
            `test.${modifier} needs a reason and a Jira key: ` +
            "{ annotation: { type: 'issue', description: 'KAN-20: <reason>' } } on the test.",
        });
      },
    };
  },
};

const noXpath = {
  meta: {
    type: 'problem',
    docs: { description: 'Never use XPath selectors.' },
  },
  create(context) {
    return {
      CallExpression(node) {
        if (propName(node.callee) !== 'locator') return;
        const selector = stringValue(node.arguments[0]);
        if (selector !== undefined && /^\s*(xpath=|\/\/|\(\/\/|\.\.?\/)/.test(selector)) {
          context.report({ node, message: 'Never use XPath. Use getByRole, getByLabel, getByPlaceholder or getByText.' });
        }
      },
    };
  },
};

export default {
  meta: { name: 'qa' },
  rules: {
    'no-locators-in-specs': noLocatorsInSpecs,
    'annotated-skip': annotatedSkip,
    'no-xpath': noXpath,
  },
};
