# Livra.me · JeanCarloEM.com · MPL-2.0 · FT-025 A17
"""Reproduz o piso da libc, sem instalar pacotes nem simular a versão do kernel."""
from hashlib import sha256
from pathlib import Path
import subprocess
import sys
import tarfile
from urllib.request import urlopen

# Índices main/binary-*/Packages.gz em old-releases.ubuntu.com/ubuntu/dists/saucy/
ARQUIVOS={
    'x64':('amd64','ld-2.17.so','6cb135b4d04e93ef7ebaae16b5a0d6a9c689231f9dff90044f1a3d9ccc19ae14'),
    'x86':('i386','ld-2.17.so','03b89040da82e47b340e54500780fd0a20a23d639fb0dbf2b11dea29d60f61af'),
    'arm32':('armhf','ld-2.17.so','d753a0306137c15d484b5e79059b0a2bd5e88911fcce5d437b08d13d062e61a2'),
    'arm64':('arm64','ld-2.17.so','597bbe6c497a12c3fe4465c3b5868e551c1576de044ad98d308323d056de17ed'),
}
BASE='https://old-releases.ubuntu.com/ubuntu/pool/main/e/eglibc/'


DEV={
    'arm32':'2ad33200474bd13004d81a68b3acc2d70ccfa8968c2475701d2f8afc1c6b08f3',
    'arm64':'f06d4fd10ec2b8d2b880a37976e0199db8bf427ca54b9c6c5da4cfe0e0db71b3',
    'x64':'36b025b5def81c542acc281f4951089db3cf30bdfcb901e1ce9248e41c56ce65',
    'x86':'8539d7aa5e336559c117c07a955cdc902e2176342606e22bbf65d5d512e88e19',
}


def obter(cpu,dev=False):
    arch,_,digest=ARQUIVOS[cpu]
    pasta=Path('dist/pisos')/cpu
    pasta.mkdir(parents=True,exist_ok=True)
    nome='libc6_2.17-93ubuntu4_'+arch+'.deb'
    if dev:
        nome=nome.replace('libc6_','libc6-dev_')
        digest=DEV[cpu]
    pacote=pasta/nome
    if not pacote.exists():
        with urlopen(BASE+nome,timeout=60) as r:
            dados=r.read()
        if sha256(dados).hexdigest()!=digest:
            raise ValueError('Pacote incorreto '+nome)
        pacote.write_bytes(dados)
    if sha256(pacote.read_bytes()).hexdigest()!=digest:
        raise ValueError('Cache incorreto '+nome)
    return pasta,pacote


def preparar(cpu,dev=False):
    pasta,pacote=obter(cpu,dev)
    nomes={ARQUIVOS[cpu][1]:'ld.so','libc-2.17.so':'libc.so.6','libdl-2.17.so':'libdl.so.2',
           'libm-2.17.so':'libm.so.6','libpthread-2.17.so':'libpthread.so.0'}
    if dev:
        nomes={n:n for n in ['crt1.o','crti.o','crtn.o','libc_nonshared.a']}
    with subprocess.Popen(['dpkg-deb','--fsys-tarfile',str(pacote)],stdout=subprocess.PIPE) as proc:
        with tarfile.open(mode='r|',fileobj=proc.stdout) as t:
            for f in t:
                n=Path(f.name).name
                if f.isfile() and n in nomes:
                    p=pasta/nomes.pop(n)
                    p.write_bytes(t.extractfile(f).read())
                    p.chmod(0o755)
        proc.stdout.read()
    if proc.returncode or nomes:
        raise ValueError((cpu,nomes))
    print(cpu,pacote.name,sha256(pacote.read_bytes()).hexdigest())


# Cada cliente usa os objetos de partida, libc e libdl da mesma distribuição.
COMPILADORES={
    'x86':('i686-linux-gnu-gcc','ld-linux.so.2','qemu-i386'),
    'x64':('gcc','ld-linux-x86-64.so.2',None),
    'arm32':('arm-linux-gnueabihf-gcc','ld-linux-armhf.so.3','qemu-arm'),
    'arm64':('aarch64-linux-gnu-gcc','ld-linux-aarch64.so.1','qemu-aarch64'),
}


def testar(cpu,local):
    from cliente import executar
    import os
    raiz=Path('dist/pisos')/cpu
    gcc,interpretador,qemu=COMPILADORES[cpu]
    if not local:
        subprocess.run([gcc,'-O2',*(['-U_TIME_BITS','-D_TIME_BITS=32'] if cpu in ('arm32','x86') else []),
                        '-fno-pie','-fno-stack-protector','-c','tests/cliente.c',
                        '-o',str(raiz/'cliente.o')],check=True)
        subprocess.run([gcc,'-nostdlib','-no-pie','-Wl,--dynamic-linker=/lib/'+interpretador,
                        '-o','cliente','crt1.o','crti.o','cliente.o','libc.so.6','libdl.so.2',
                        'libc_nonshared.a','ld.so','-lgcc','crtn.o'],cwd=raiz,check=True)
    if local and qemu:
        qemu='.ia.rules/cache/linux-tests/qemu/usr/bin/'+qemu+'-static'
    cmd=([qemu] if qemu else [])+[str(raiz/'ld.so'),'--inhibit-cache','--library-path',str(raiz)]
    cliente=str(raiz/'cliente')
    libs=subprocess.check_output([*cmd,'--list',cliente],text=True)
    for lib in ['libc.so.6','libdl.so.2']:
        if str(raiz/lib) not in libs:
            raise RuntimeError(libs)
    print(libs)
    os.environ['LIVRA_PASTA_PROVAS']='dist/provas-glibc217'
    executar(cpu+'-linux',[*cmd,cliente],glibc=dict(versao='2.17',pacote=ARQUIVOS[cpu][2],libs=libs))


if __name__=='__main__':
    for cpu in ARQUIVOS:
        for dev in (False,True):
            if '--baixar' in sys.argv:
                obter(cpu,dev)
            else:
                preparar(cpu,dev)
        if '--executar' in sys.argv or '--local' in sys.argv:
            testar(cpu,'--local' in sys.argv)
