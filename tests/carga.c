/* Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N15
   Cliente Linux. Executar também sob Memcheck e Helgrind contra o mesmo .so. */
#include "livra.h"
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static const uint8_t pedido[]="{\"operacao\":\"duracao\",\"entrada\":{\"atual\":120,\"final\":480}}";

static void verificar(void){
    livra_resposta *r=livra_executar(pedido,sizeof pedido-1);
    if(!r||livra_tamanho(r)!=3||memcmp(livra_dados(r),"360",3))abort();
    livra_liberar(r);
}
static void observar(double saldo,double juros,double fluxo){
    if(juros!=0||fluxo!=100||saldo<100||saldo>1200)abort();
    verificar();
}
static void *carga(void *p){
    const size_t n=*(size_t*)p;
    for(size_t i=0;i<n;i++){
        if(fase(0,100,12,0,0,observar)!=1200)abort();
        livra_resposta *r=livra_executar((const uint8_t*)"{",1);
        if(!r||!livra_tamanho(r))abort();
        livra_liberar(r);
        verificar();
    }
    return NULL;
}
int main(int argc,char **argv){
    size_t n=argc==2?strtoul(argv[1],NULL,10):32;
    if(!n||n>100000)return 1;
    uint8_t *b=malloc(4194304);
    if(!b)return 2;
    memset(b,' ',4194304);
    memcpy(b,pedido,sizeof pedido-1);
    livra_resposta *r=livra_executar(b,4194304);
    free(b);
    if(!r||livra_tamanho(r)!=3||memcmp(livra_dados(r),"360",3))return 3;
    livra_liberar(r);
    pthread_t ids[4];
    for(size_t i=0;i<4;i++)if(pthread_create(&ids[i],NULL,carga,&n))return 4;
    for(size_t i=0;i<4;i++)if(pthread_join(ids[i],NULL))return 5;
    printf("4 threads, %zu ciclos, %zu reentradas, entrada limite de 4 MiB OK\n",4*n,48*n);
    return 0;
}
