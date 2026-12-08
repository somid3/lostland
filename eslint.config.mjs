// ESLint flat config (Next 16 removed `next lint`; run `npm run lint`).
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const config = [
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // These three rules exist for the React Compiler, which this project
      // does not use. They misread the house pattern (a `use…Logic` hook
      // returning one object that also carries refs) and flag every read of
      // that object, and they forbid the mount-time setState that the
      // static-export hydration discipline relies on.
      'react-hooks/refs': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
    },
  },
  { ignores: ['.next/**', 'out/**', 'public/**', 'next-env.d.ts', '.cache/**'] },
];

export default config;
