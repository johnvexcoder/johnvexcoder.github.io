import next from "eslint-config-next/core-web-vitals";

const config = [
  { ignores: [".next/**", "out/**", "node_modules/**", "public/**", "next-env.d.ts", "test-results/**", "playwright-report/**"] },
  ...next,
  { rules: { "@next/next/no-img-element": "off" } },
];
export default config;
