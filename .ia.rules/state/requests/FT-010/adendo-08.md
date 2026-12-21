Avalie e, sendo técnica e operacionalmente viável, implemente via GitHub Actions a consolidação dos indicadores econômicos e suas projeções, transferindo os cálculos estatísticos do client para o build.\
\
Inspecione as fontes e determine, para cada indicador, as estatísticas e metodologias de projeção pertinentes, incluindo médias, medianas e outras medidas necessárias, preservando precisão, rastreabilidade e consistência.\
\
Gere um único arquivo de dados consolidado, normalizado e extremamente compacto, contendo somente as informações necessárias ao consumo pelo produto, dispensando o download de históricos brutos pelo client. Versione-o no próprio repositório e disponibilize-o pelo GitHub Pages.\
\
Se viável, configure atualização automática semanal via agendamento do GitHub Actions. O processo DEVE atualizar cirurgicamente cada índice e indicador, de forma independente, fail-safe e resiliente, preservando os últimos dados válidos diante de falhas, indisponibilidade de fontes ou resultados inconsistentes. Atualizações parciais somente DEVEM ser incorporadas após validação individual, sem comprometer os demais dados ou destruir versões anteriores válidas.\
\
Implemente controles de integridade, validação, rastreabilidade, recuperação e prevenção de execuções ou commits recursivos. Preserve os dados de origem e garanta que falhas não publiquem artefatos corrompidos ou incompletos.\
\
Valide a atualização, a compatibilidade com os consumidores e a redução efetiva do volume transferido e do processamento client-side.
