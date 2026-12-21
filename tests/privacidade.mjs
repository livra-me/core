/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005 */
/** Índices públicos são permitidos. Uma simulação anônima não grava planos ou cotas. */
export async function registrosPrivados(){
  const bancos=await indexedDB.databases()
  const contagens=[]
  for(const {name} of bancos){
    if(name!=='livra-v2')throw Error('Banco inesperado')
    const db=await new Promise(ok=>{const q=indexedDB.open(name);q.onsuccess=()=>ok(q.result)})
    try{
      for(const k of ['cotas','planos'])contagens.push(await new Promise(ok=>{
        const q=db.transaction(k).objectStore(k).count()
        q.onsuccess=()=>ok(q.result)
      }))
    }finally{db.close()}
  }
  return [contagens.filter(Boolean),localStorage.length,document.cookie]
}
