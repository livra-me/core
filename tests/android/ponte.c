/* Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · N15 */
#include <jni.h>
#define main cliente_c
#include "../cliente.c"
#undef main

/* Executa o mesmo consumidor de ABI no processo Android da arquitetura solicitada. */
JNIEXPORT jint JNICALL Java_me_livra_teste_Prova_executar(JNIEnv *env, jclass cls,
        jstring pedido, jstring resposta, jstring biblioteca){
    (void)cls;
    const char *in=(*env)->GetStringUTFChars(env,pedido,NULL);
    const char *out=(*env)->GetStringUTFChars(env,resposta,NULL);
    const char *lib=(*env)->GetStringUTFChars(env,biblioteca,NULL);
    char *args[]={"cliente",(char *)lib};
    int rc=freopen(in,"r",stdin)&&freopen(out,"w",stdout)?cliente_c(2,args):8;
    (*env)->ReleaseStringUTFChars(env,pedido,in);
    (*env)->ReleaseStringUTFChars(env,resposta,out);
    (*env)->ReleaseStringUTFChars(env,biblioteca,lib);
    return rc;
}
