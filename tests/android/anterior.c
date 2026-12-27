/* Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N13 */
#include <jni.h>
#define main testar_cliente_anterior
#include "../cliente_anterior.c"
#undef main

JNIEXPORT jint JNICALL Java_me_livra_teste_Anterior_executar(JNIEnv *env, jclass classe) {
    (void)env;
    (void)classe;
    return testar_cliente_anterior();
}
