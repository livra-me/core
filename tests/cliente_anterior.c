/* Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N13
   Consumidor da API pública de v0.1.22. Usar exclusivamente o livra.h daquele ZIP. */
#include "livra.h"
#include <math.h>
#include <stddef.h>
#include <stdio.h>

typedef struct { double saldo, juros, fluxo; } Linha;
typedef struct {
    double inicial, parcela, taxa, ajuste, final;
    size_t meses;
    const Linha *linhas;
} Caso;

static const Linha aportes[] = {
    {100,0,100}, {200,0,100}, {300,0,100}, {400,0,100}, {500,0,100},
    {600,0,100}, {700,0,100}, {800,0,100}, {900,0,100}, {1000,0,100},
    {1100,0,100}, {1200,0,100}, {1310,0,110}
};
static const Linha saques[] = {
    {1100,0,-100}, {1000,0,-100}, {900,0,-100}, {800,0,-100},
    {700,0,-100}, {600,0,-100}, {500,0,-100}, {400,0,-100},
    {300,0,-100}, {200,0,-100}, {100,0,-100}, {0,0,-100}
};
static const Linha juros[] = {{111,1,10}, {122.11,1.11,10}};
#define TAM(v) (sizeof(v)/sizeof((v)[0]))
static const Caso casos[] = {
    {0,100,0,.10,1310,TAM(aportes),aportes},
    {1200,-100,0,0,0,TAM(saques),saques},
    {100,10,.01,0,122.11,TAM(juros),juros},
    {50,0,0,0,50,0,NULL}
};

static const Caso *atual;
static size_t chamadas;
static int falhou;

static int igual(double recebido, double previsto) {
    return isfinite(recebido) && fabs(recebido-previsto)<=1e-9;
}

static void conferir(double saldo, double juro, double fluxo) {
    if (chamadas>=atual->meses) {
        falhou=1;
        return;
    }
    const Linha *l=&atual->linhas[chamadas++];
    if (!igual(saldo,l->saldo) || !igual(juro,l->juros) || !igual(fluxo,l->fluxo))
        falhou=1;
}

int main(void) {
    for (size_t i=0;i<TAM(casos);i++) {
        atual=&casos[i];
        for (int observar=1;observar>=0;observar--) {
            chamadas=0;
            falhou=0;
            double fim=fase(atual->inicial,atual->parcela,(uint32_t)atual->meses,
                            atual->taxa,atual->ajuste,observar ? conferir : NULL);
            if (falhou || chamadas!=(observar ? atual->meses : 0) || !igual(fim,atual->final)) {
                fprintf(stderr,"v0.1.22 caso %d, observador %d, chamadas %d, saldo %.15g\n",
                        (int)i+1,observar,(int)chamadas,fim);
                return 1;
            }
        }
    }
    return 0;
}
