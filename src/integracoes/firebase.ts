// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · RCF.md FT-005
import type { Perfil } from './acesso'
import { initializeApp } from '@firebase/app'
import { deleteUser,reauthenticateWithPopup,GoogleAuthProvider,getAuth,onAuthStateChanged,signInWithPopup,signOut } from '@firebase/auth'

/** Cadastro/login no Google sob demanda. Revalida a sessão em mudanças de conectividade. */
export function conectar(config:{apiKey:string;appId:string;projectId:string;authDomain:string},
  publicar:(p:Perfil|null,aviso?:string)=>void){
  const auth=getAuth(initializeApp(config))
  let revisao=0,recusado=false
  let titular:string|undefined
  async function atualizar(){
    const id=++revisao
    const usuario=auth.currentUser
    if(titular!==usuario?.uid)publicar(null)
    titular=usuario?.uid
    if(!usuario||usuario.isAnonymous||!usuario.providerData.some(p=>p.providerId==='google.com')) return publicar(null)
    const offline=!navigator.onLine
    if(offline&&recusado) return publicar(null,'Reconecte para confirmar a sessão.')
    try{
      if(!offline) await usuario.getIdToken(true)
      if(id!==revisao||usuario!==auth.currentUser) return
      const url=usuario.photoURL
      const foto=url&&/^https:\/\/lh[0-9]+\.googleusercontent\.com\//.test(url)?url:undefined
      recusado=false
      publicar({uid:usuario.uid,nome:usuario.displayName?.trim()||'Usuário',foto,offline,
        token:async()=>{
          if(offline||id!==revisao||auth.currentUser!==usuario)throw Error()
          const token=await usuario.getIdToken()
          if(id!==revisao||auth.currentUser!==usuario)throw Error()
          return token
        },
        invalidar:()=>{
          if(id===revisao&&usuario===auth.currentUser){
            revisao++;recusado=true;publicar(null,'Sessão inválida. Entre novamente.')
            void signOut(auth).catch(()=>{})
          }
        }})
    }catch{
      if(id===revisao){recusado=true;publicar(null,'Sessão não confirmada. Entre novamente.')}
    }
  }
  const parar=onAuthStateChanged(auth,atualizar,()=>publicar(null,'Falha de autenticação.'))
  window.addEventListener('online',atualizar)
  window.addEventListener('offline',atualizar)
  return {
    excluir:async()=>{
      const user=auth.currentUser
      if(!user)throw Error('Sessão encerrada.')
      await reauthenticateWithPopup(user,new GoogleAuthProvider())
      if(user!==auth.currentUser)throw Error('Sessão alterada.')
      await deleteUser(user)
    },
    entrar:()=>signInWithPopup(auth,new GoogleAuthProvider()),
    sair:()=>{revisao++;publicar(null);return signOut(auth)},
    encerrar:()=>{revisao++;parar();window.removeEventListener('online',atualizar);window.removeEventListener('offline',atualizar)}
  }
}
