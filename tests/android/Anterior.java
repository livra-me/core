// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N13
package me.livra.teste;

import java.io.File;
import java.io.IOException;

/** Cada etapa inicia um processo limpo, com a mesma ponte ligada ao SONAME de v0.1.22. */
public final class Anterior extends android.app.Activity {
    private static native int executar();

    @Override public void onCreate(android.os.Bundle b) {
        super.onCreate(b);
        String etapa=getIntent().getStringExtra("etapa");
        if (!"anterior".equals(etapa) && !"candidato".equals(etapa) && !"retorno".equals(etapa))
            throw new IllegalArgumentException("Etapa desconhecida");
        System.loadLibrary("candidato".equals(etapa) ? "livra" : "historica");
        System.loadLibrary("consumidor");
        if (executar()!=0) throw new IllegalStateException("ABI divergente em "+etapa);
        try {
            if (!new File(getFilesDir(),etapa).createNewFile()) throw new IOException("Marcador repetido");
        } catch(IOException e) {
            throw new RuntimeException(e);
        }
    }
}
