// eslint-disable-next-line @n8n/community-nodes/no-restricted-imports
import { NodeVM, VMScript } from 'vm2';

export function runUserScript(
  code: string,
  sandbox: Record<string, any>,
  timeoutMs = 120000,
) {
  const vm = new NodeVM({
    console: 'redirect',
    timeout: timeoutMs,
    sandbox,
    wrapper: 'commonjs',
    eval: false,
    wasm: false,
    require: {
      external: false, // evita require arbitrario
      builtin: [],     // no builtins
      root: "./",
    },
  });

  const script = new VMScript(code, 'user-script.js');
  return vm.run(script);
}
