/* Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · N13–15
   Cliente C de homologação. Copia uma pergunta por linha, sem calcular em C. */
#include "../src/core/rust/livra.h"
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifdef _WIN32
#include <windows.h>
#include <psapi.h>
#ifdef _MSC_VER
#pragma comment(lib,"psapi.lib")
#endif
#define abrir(p) LoadLibraryA(p)
#define simbolo(h,n) GetProcAddress(h,n)
#else
#include <dlfcn.h>
#include <sys/resource.h>
#define abrir(p) dlopen(p,RTLD_NOW|RTLD_LOCAL)
#define simbolo(h,n) dlsym(h,n)
#endif

/* Pico do processo consumidor, inclui o hospedeiro e a biblioteca. */
static unsigned long long pico(void){
#ifdef _WIN32
    PROCESS_MEMORY_COUNTERS m;
    if(!GetProcessMemoryInfo(GetCurrentProcess(),&m,sizeof(m)))return 0;
    return m.PeakWorkingSetSize;
#else
    struct rusage m;
    if(getrusage(RUSAGE_SELF,&m))return 0;
#ifdef __APPLE__
    return m.ru_maxrss;
#else
    return (unsigned long long)m.ru_maxrss*1024;
#endif
#endif
}
static double observado;
static void linha(double saldo,double juros,double fluxo){
    (void)juros;
    (void)fluxo;
    observado=saldo;
}

/* O nome do arquivo é passado pelo executor do alvo. Códigos distintos
   distinguem carga, símbolos, retrocompatibilidade, memória e resposta. */
int main(int argc,char **argv){
    if(argc!=2) return 1;
    void *h=abrir(argv[1]);
    if(!h){
#ifndef _WIN32
        fprintf(stderr,"%s\n",dlerror());
#endif
        return 2;
    }
    livra_resposta *(*executar)(const uint8_t*,size_t)=(void*)simbolo(h,"livra_executar");
    const uint8_t *(*dados)(const livra_resposta*)=(void*)simbolo(h,"livra_dados");
    size_t (*tamanho)(const livra_resposta*)=(void*)simbolo(h,"livra_tamanho");
    void (*liberar)(livra_resposta*)=(void*)simbolo(h,"livra_liberar");
    double (*antigo)(double,double,uint32_t,double,double,livra_linha)=(void*)simbolo(h,"fase");
    if(!antigo||!executar||!dados||!tamanho||!liberar)return 3;
    if(antigo(0,100,13,0,.1,linha)!=1310||observado!=1310)return 4;
    const int limite=4*1024*1024+2;
    char *s=malloc(limite);
    if(!s)return 5;
    while(fgets(s,limite,stdin)){
        size_t n=strcspn(s,"\r\n");
        livra_resposta *r=executar((const uint8_t*)s,n);
        if(!r||!dados(r)||!tamanho(r))return 6;
        if(fwrite(dados(r),1,tamanho(r),stdout)!=tamanho(r))return 7;
        liberar(r);
        putchar('\n');
    }
    free(s);
    if(ferror(stdin)||fflush(stdout)!=0)return 9;
    /* Uma linha de metadados fora dos pedidos, inclusive no APK. */
    printf("pico_bytes=%llu\n",pico());
    return fflush(stdout)!=0;
}
