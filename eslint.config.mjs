import eslint from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

// Check package imports as well as relative imports into a sibling checkout.
const product =
  /^(?:@hutian-os|@hutian-device|#api|@hutian-ai\/(?:matrix-agents-chat|projects|(?:memory|knowledge)-gateway-client))(?:\/|[?#]|$)|^(?:\.\.\/)+os(?:\/|[?#]|$)|\/os\/(?:apps|modules|device|packages|\.local)\//;
const message = "设计系统通过 props 和回调接收数据。业务依赖留在消费应用。";
const match = product.source.replaceAll("\\/", "\\x2f");

export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/build/**",
      "**/.next/**",
      "**/target/**",
      "third-party/**",
      "patches/**",
      ".local/**",
      ".agents/**",
      ".husky/**",
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,

  { languageOptions: { globals: { ...globals.node, ...globals.browser } } },
  {
    files: ["{src,apps/docs/src}/**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ regex: product.source, message }] },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: [
            `:matches(ImportExpression, TSImportType, TSExternalModuleReference) > Literal[value=/${match}/]`,
            `CallExpression[callee.name='require'] > Literal.arguments[value=/${match}/]`,
            `:matches(ImportExpression, TSImportType, TSExternalModuleReference, CallExpression[callee.name='require']) > TemplateLiteral[expressions.length=0] > TemplateElement[value.cooked=/${match}/]`,
          ].join(", "),
          message,
        },
      ],
    },
  },
);
