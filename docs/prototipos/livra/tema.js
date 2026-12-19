/* Executado antes dos estilos para evitar a troca de cor na abertura. */
const chaveTema = 'livra_demo_tema';
function temaSalvo() {
  try {
    const valor = localStorage.getItem(chaveTema);
    return valor === 'claro' || valor === 'escuro' ? valor : null;
  } catch { return null; }
}
document.documentElement.dataset.tema = temaSalvo() || 'claro';
