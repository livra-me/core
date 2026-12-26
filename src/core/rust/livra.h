/*! Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · Proprietário · N12 */
#ifndef LIVRA_CORE_H
#define LIVRA_CORE_H
#include <stdint.h>
#ifdef __cplusplus
extern "C" {
#endif
/* Callback síncrono opcional. Taxas em frações, pagamentos negativos para saques. */
typedef void (*livra_linha)(double saldo, double juros, double fluxo);
double fase(double saldo, double pagamento, uint32_t meses, double taxa,
            double ajuste, livra_linha observar);
#ifdef __cplusplus
}
#endif
#endif
