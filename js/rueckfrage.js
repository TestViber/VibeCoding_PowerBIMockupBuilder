// Eigene Rückfrage statt window.confirm (das in eingebetteten Ansichten blockiert sein kann).

let offen = null;

/** Zeigt eine Ja/Nein-Rückfrage. Ergebnis: true bei „Ja“, sonst false. */
export function rueckfrage(text, jaText = 'Ja') {
  const dialog = document.getElementById('rueckfrage');
  document.getElementById('rueckfrage-text').textContent = text;
  document.getElementById('rueckfrage-ja').textContent = jaText;
  const vorher = document.activeElement;
  offen?.(false);
  return new Promise((ok) => {
    offen = (antwort) => {
      offen = null;
      if (dialog.open) dialog.close();
      vorher?.focus?.({ preventScroll: true });
      ok(antwort);
    };
    dialog.showModal();
    document.getElementById('rueckfrage-nein').focus();
  });
}

export function rueckfrageEinrichten() {
  const dialog = document.getElementById('rueckfrage');
  document.getElementById('rueckfrage-ja').addEventListener('click', () => offen?.(true));
  document.getElementById('rueckfrage-nein').addEventListener('click', () => offen?.(false));
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    offen?.(false);
  });
}
