// Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · N15
package me.livra.teste;
import java.io.*;

/** Atividade descartável, sem acesso à rede ou dados do usuário. */
public final class Prova extends android.app.Activity implements Runnable {
    private static native int executar(String pedido, String resposta, String biblioteca);
    @Override public void onCreate(android.os.Bundle b) {
        super.onCreate(b);
        System.loadLibrary("livra");
        System.loadLibrary("cliente");
        new Thread(this).start();
    }
    @Override public void run() {
        File d=getFilesDir();
        File pedido=new File(d,"pedidos");
        try {
            try(InputStream in=getAssets().open("pedidos"); OutputStream out=new FileOutputStream(pedido)){
                byte[] bloco=new byte[16384];
                for(int n;(n=in.read(bloco))>0;)out.write(bloco,0,n);
            }
            int rc=executar(pedido.getPath(),new File(d,"respostas").getPath(),
                getApplicationInfo().nativeLibraryDir+"/liblivra.so");
            if(rc!=0)throw new IOException("Cliente C "+rc);
            new File(d,"fim").createNewFile();
        } catch(IOException e) {throw new RuntimeException(e);}
    }
}
