const fs = require('node:fs')
const ts = require('typescript')
require.extensions['.ts'] = (mod, file) => {
  const compiled = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  })
  mod._compile(compiled.outputText, file)
}
