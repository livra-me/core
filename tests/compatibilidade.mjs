/*! Livra.me · JeanCarloEM.com · github.com/livra-me/core · Proprietário · FT-014 I30 */
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {codigos,conferir} from '../src/integracoes/consolidado.ts'

/** Compara respostas v1 do mesmo corte sem atualizar cache, produtor ou arquivo publicado. */
export async function compararPacotes(base,candidato,agora=Date.now()){
  await conferir(base)
  await conferir(candidato)
  assert(base.o&&base.s,'Controle sem perfis ou composições')
  // I2 e I30. O leitor verifica o pacote inteiro, inclusive séries novas.
  for(const id of codigos)assert(Object.hasOwn(base.d,id)&&Object.hasOwn(candidato.d,id),'Série obrigatória ausente '+id)
  for(const [id,serie] of Object.entries({...candidato.d,...candidato.b})){
    assert(serie.t<=agora,'Coleta futura '+id)
    assert(agora-serie.t<30*86400000,'Coleta expirada '+id)
  }
  // A coleta pode ser posterior. Os meses, retornos e estatísticas não podem mudar.
  for(const grupo of ['d','b']){
    for(const [id,serie] of Object.entries(base[grupo]??{})){
      const outra=candidato[grupo]?.[id]
      assert(outra,'Série ausente '+id)
      assert(outra.t>=serie.t,'Coleta anterior '+id)
      assert.equal(outra.m,serie.m,'Corte diferente '+id)
      assert.deepEqual(outra.a,serie.a,'Histórico diferente '+id)
      assert.deepEqual(outra.j,serie.j,'Resumo diferente '+id)
      assert.deepEqual(candidato.o?.[id],base.o[id],'Perfil diferente '+id)
    }
  }
  for(const campo of ['s','r','p'])assert.deepEqual(candidato[campo],base[campo],'Divergência em '+campo)
}

/** Aplica o teto e a codificação do leitor de produção a cada resposta preservada. */
function ler(path){
  const bytes=readFileSync(path)
  assert(bytes.length<=32768,'Resposta acima de 32 KiB')
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  assert.equal(process.argv.length,4,'Informe o controle publicado e a resposta candidata do mesmo corte.')
  const base=ler(process.argv[2]),candidato=ler(process.argv[3])
  await compararPacotes(base,candidato)
  console.log('Cobertura v1 do corte conferida',base.h,candidato.h)
}
