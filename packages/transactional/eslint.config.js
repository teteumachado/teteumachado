import { config } from '@workspace/eslint-config/react-internal'

export default [
  ...config,
  {
    ignores: ['.react-email/**'],
  },
]
