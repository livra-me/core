// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 A19
const {execFileSync} = require('node:child_process')
const path = require('node:path')

/** Antes da tag, verificar os pacotes já montados pelo mecanismo oficial. */
exports.verify = ({payload}) => {
  execFileSync(process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3'),
    ['-B', 'scripts/homologar.py', payload.version],
    {cwd:path.resolve(__dirname,'../..'),stdio:'inherit',windowsHide:true})
  return {ok:true}
}
