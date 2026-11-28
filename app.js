'use strict';

const CLE = 'agathe_entries_v1';
const TYPES = {
  tete: { label: 'Maux de tête', icon: '🤕' },
  ventre: { label: 'Ventre', icon: '🫃' },
  pipi: { label: 'Pipi au lit', icon: '💧' }
};
const INTENSITES = { faible: 'Faible', moyen: 'Moyen', fort: 'Fort' };

const $ = (selecteur) => document.querySelector(selecteur);
const maintenant = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return {
    date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`,
    time: `${p(d.getHours())}:${p(d.getMinutes())}`
  };
};

function lire() {
  try {
    const donnees = JSON.parse(localStorage.getItem(CLE) || '[]');
    return Array.isArray(donnees) ? donnees : [];
  } catch {
    return [];
  }
}

function ecrire(entrees) {
  localStorage.setItem(CLE, JSON.stringify(entrees));
}

function triees() {
  return lire().slice().sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
}

function dateLisible(date) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
}

let typeCourant = null;
let minuteurToast;

function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('visible');
  clearTimeout(minuteurToast);
  minuteurToast = setTimeout(() => el.classList.remove('visible'), 2200);
}

function ouvreFormulaire(type) {
  typeCourant = type;
  const pipi = type === 'pipi';
  $('#form-title').textContent = `${TYPES[type].icon} ${TYPES[type].label}`;
  $('#intensity-group').hidden = pipi;
  $('#duration-group').hidden = pipi;
  document.querySelectorAll('input[name="intensite"]').forEach((radio) => {
    radio.checked = false;
    radio.required = !pipi;
  });
  $('#duree').value = '';
  $('#note').value = '';
  $('#date').value = maintenant().date;
  $('#time').value = maintenant().time;
  $('#form').hidden = false;
  document.querySelectorAll('.gros').forEach((b) => {
    b.classList.toggle('selectionne', b.dataset.type === type);
  });
  if (!pipi) $('#form').querySelector('input[name="intensite"]').focus();
  else $('#form').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function fermeFormulaire() {
  $('#form').hidden = true;
  typeCourant = null;
  document.querySelectorAll('.gros').forEach((b) => b.classList.remove('selectionne'));
}

function rendHistorique() {
  const contenu = $('#history');
  contenu.textContent = '';
  const entrees = triees();
  if (!entrees.length) {
    const vide = document.createElement('p');
    vide.className = 'vide';
    vide.textContent = 'Aucune entrée pour le moment.';
    contenu.appendChild(vide);
    return;
  }

  let jourCourant = null;
  entrees.forEach((entree) => {
    if (entree.date !== jourCourant) {
      jourCourant = entree.date;
      const titre = document.createElement('h3');
      titre.className = 'jour';
      titre.textContent = dateLisible(entree.date);
      contenu.appendChild(titre);
    }

    const lignee = document.createElement('div');
    lignee.className = 'entree';

    const icon = document.createElement('span');
    icon.className = 'icon';
    icon.textContent = TYPES[entree.type]?.icon || '•';

    const details = document.createElement('div');
    details.className = 'details';
    const titre = document.createElement('div');
    titre.className = 'titre';
    titre.textContent = `${TYPES[entree.type]?.label || entree.type} · ${entree.time}`;
    details.appendChild(titre);

    const meta = [];
    if (entree.intensite) meta.push(INTENSITES[entree.intensite] || entree.intensite);
    if (entree.duree) meta.push(`${entree.duree} min`);
    if (meta.length) {
      const ligneMeta = document.createElement('div');
      ligneMeta.className = 'meta';
      ligneMeta.textContent = meta.join(' · ');
      details.appendChild(ligneMeta);
    }
    if (entree.note) {
      const note = document.createElement('div');
      note.className = 'note';
      note.textContent = entree.note;
      details.appendChild(note);
    }

    const supprimer = document.createElement('button');
    supprimer.type = 'button';
    supprimer.className = 'supprimer';
    supprimer.textContent = '✕';
    supprimer.setAttribute('aria-label', 'Supprimer cette entrée');
    supprimer.addEventListener('click', () => {
      if (confirm('Supprimer cette entrée ?')) {
        ecrire(lire().filter((e) => e.id !== entree.id));
        rendHistorique();
      }
    });

    lignee.append(icon, details, supprimer);
    contenu.appendChild(lignee);
  });
}

function csv() {
  const lignes = [['Date', 'Heure', 'Type', 'Intensité', 'Durée (min)', 'Note']];
  triees().reverse().forEach((e) => {
    lignes.push([
      e.date,
      e.time,
      TYPES[e.type]?.label || e.type,
      e.intensite || '',
      e.duree || '',
      e.note || ''
    ]);
  });
  return '\uFEFF' + lignes
    .map((ligne) => ligne.map((valeur) => `"${String(valeur).replace(/"/g, '""')}"`).join(';'))
    .join('\r\n');
}

document.querySelectorAll('.gros').forEach((bouton) => {
  bouton.addEventListener('click', () => ouvreFormulaire(bouton.dataset.type));
});

$('#annuler').addEventListener('click', fermeFormulaire);

$('#form').addEventListener('submit', (evenement) => {
  evenement.preventDefault();
  if (!typeCourant) return;
  const pipi = typeCourant === 'pipi';
  const entrees = lire();
  entrees.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type: typeCourant,
    date: $('#date').value,
    time: $('#time').value,
    intensite: pipi ? null : ($('#form').querySelector('input[name="intensite"]:checked')?.value || null),
    duree: pipi ? null : (parseInt($('#duree').value, 10) || null),
    note: $('#note').value.trim()
  });
  ecrire(entrees);
  fermeFormulaire();
  rendHistorique();
  toast('Enregistré ✅');
});

$('#export').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([csv()], { type: 'text/csv;charset=utf-8' }));
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = `suivi-agathe-${maintenant().date}.csv`;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Fichier téléchargé ✅');
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

rendHistorique();
