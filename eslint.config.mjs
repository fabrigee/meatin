import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';
import globals from "globals";
import tseslint from "typescript-eslint";

export default [
  {
    ignores: ["dist/**", "build/**", "node_modules/**", ".aistudio/**", "**/*.lock", "migrated_prompt_history/**"]
  },
  ...tseslint.configs.recommended,
  firebaseRulesPlugin.configs['flat/recommended'],
  {
    languageOptions: { globals: globals.browser },
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "off"
    }
  }
];

