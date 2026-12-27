/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · N12 */
#ifndef LIVRA_CORE_H
#define LIVRA_CORE_H
#include <stdint.h>
#include <stddef.h>
#ifdef __cplusplus
extern "C" {
#endif
/* Callback síncrono opcional. Taxas em frações, pagamentos negativos para saques. */
/* N13. O pedido JSON pertence ao chamador durante a chamada. Resposta opaca,
   UTF-8 sem terminador. Verifique retorno nulo inclusive ao criar controle. Liberar uma única vez na biblioteca de origem. */
typedef struct livra_resposta livra_resposta;
livra_resposta *livra_executar(const uint8_t *pedido, size_t tamanho);
const uint8_t *livra_dados(const livra_resposta *resposta);
size_t livra_tamanho(const livra_resposta *resposta);
void livra_liberar(livra_resposta *resposta);
/* Um controle por pedido. Pode cancelar de outra thread. Aguardar o retorno
   de todas as chamadas antes de liberar o controle, uma única vez. */
typedef struct livra_controle livra_controle;
livra_controle *livra_controle_novo(void);
void livra_cancelar(const livra_controle *controle);
livra_resposta *livra_executar_controlado(const uint8_t *pedido, size_t tamanho,
                                          const livra_controle *controle);
void livra_controle_liberar(livra_controle *controle);
typedef void (*livra_linha)(double saldo, double juros, double fluxo);
double fase(double saldo, double pagamento, uint32_t meses, double taxa,
            double ajuste, livra_linha observar);
#ifdef __cplusplus
}
#endif
#endif
