/* Livra.me · MPL-2.0 · FT-025 N15. Diagnóstico Linux de falta de memória.
   O limite se aplica apenas ao filho. O pai não confunde sinal com sucesso. */
#include "livra.h"
#include <signal.h>
#include <stdio.h>
#include <string.h>
#include <sys/resource.h>
#include <sys/wait.h>
#include <unistd.h>

static unsigned char json[1048576];
static int consultar(void) {
    livra_resposta *r=livra_executar(json,sizeof json);
    if(!r)return 2;
    int ok=livra_tamanho(r)==3 && !memcmp(livra_dados(r),"360",3);
    livra_liberar(r);
    return ok?0:3;
}

int main(void) {
    const char *cab="{\"operacao\":\"duracao\",\"entrada\":{\"atual\":120,\"final\":480},\"extra\":\"";
    memset(json,'a',sizeof json);
    memcpy(json,cab,strlen(cab));
    memcpy(json+sizeof json-2,"\"}",2);
    /* Não aquecer o alocador antes do fork. */
    pid_t filho=fork();
    if(filho<0)return 5;
    if(!filho) {
        struct rlimit zero={0,0};
        struct rlimit original,limite;
        if(getrlimit(RLIMIT_AS,&original))_exit(6);
        limite=original;
        limite.rlim_cur=0;
        if(setrlimit(RLIMIT_CORE,&zero)||setrlimit(RLIMIT_AS,&limite))_exit(6);
        alarm(5);
        int recusado=consultar();
        if(setrlimit(RLIMIT_AS,&original))_exit(9);
        if(recusado!=2)_exit(10);
        _exit(consultar());
    }
    int estado;
    if(waitpid(filho,&estado,0)!=filho || consultar())return 7;
    if(WIFSIGNALED(estado)){
        fprintf(stderr,"filho interrompido por sinal %d, pai operacional\n",WTERMSIG(estado));
        return 128+WTERMSIG(estado);
    }
    if(!WIFEXITED(estado))return 8;
    if(!WEXITSTATUS(estado))puts("1 MiB recusado com NULL, filho e pai operacionais");
    return WEXITSTATUS(estado);
}
