import { cloudflare } from "@cloudflare/vite-plugin";
import vinext from "vinext";
import { defineConfig } from "vite";

// vinext's optimize-imports plugin rewrites `import { X } from "@chakra-ui/react"`
// into deep imports, which bypass dependency pre-bundling. Chakra/Emotion's
// internals then pull in these CommonJS-only packages, which crash the Worker
// dev runtime ("module is not defined") unless Vite pre-bundles them to ESM.
const CJS_DEPS = [
  "copy-to-clipboard",
  "hoist-non-react-statics",
  "inline-style-parser",
  "lodash.mergewith",
  "prop-types",
  "react-device-detect",
  "react-fast-compare",
  "react-is",
];

// Don't pre-bundle these in dev: the pre-bundled @chakra-ui/react barrel carries
// its own copy of Emotion's ThemeContext, while optimize-imports' deep imports use
// another, so SSR'd components lose the Chakra theme (hydration mismatch).
const SINGLE_INSTANCE_DEPS = [
  "@chakra-ui/react",
  "@chakra-ui/icons",
  "@emotion/react",
  "@emotion/styled",
];

export default defineConfig({
  plugins: [
    vinext({
      nextConfig: {
        redirects: async () => [
          { source: "/", destination: "/boot-up", permanent: true },
        ],
      },
    }),
    cloudflare(),
  ],
  environments: {
    fahru_dot_me: {
      optimizeDeps: { include: CJS_DEPS, exclude: SINGLE_INSTANCE_DEPS },
    },
  },
});
