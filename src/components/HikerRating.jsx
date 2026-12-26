import React from 'react';
import { useT } from '../i18n/I18nProvider';
import '../styles/HikerRating.css';

// Planinarski rejting na stranici profila: svaki planinar dobija svoj "karakter"
// (nivo/titulu) na osnovu svojih aktivnosti.
// Za sada je placeholder: prikazuje "misteriozni" karakter i oznaku "Uskoro".
// Kad backend doda podatke (npr. user.rating = { character, score, next }),
// ovde ce se prikazati pravi karakter, opis i napredak do sledeceg nivoa.

const TEXTS = {
  sr: {
    title: 'Planinarski rejting',
    soon: 'Uskoro',
    character: 'Tvoj karakter',
    progress: 'Napredak do sledećeg nivoa',
    note: 'Uskoro ćeš na osnovu svojih ruta i pređenih kilometara dobiti svoj planinarski karakter.',
  },
  en: {
    title: 'Hiker rating',
    soon: 'Coming soon',
    character: 'Your character',
    progress: 'Progress to next level',
    note: "Soon you'll get your hiker character based on your routes and distance covered.",
  },
};

export default function HikerRating() {
  const { lang } = useT();
  const tx = TEXTS[lang] || TEXTS.sr;

  return (
    <div className="pf-card hr-card">
      <div className="pf-card-head">
        <h3 className="pf-card-title" style={{ margin: 0 }}>{tx.title}</h3>
        <span className="hr-badge">{tx.soon}</span>
      </div>

      <div className="hr-character" aria-hidden="true">
        <div className="hr-emblem">?</div>
        <div className="hr-character__body">
          <div className="hr-label">{tx.character}</div>
          <span className="hr-skel hr-skel--title" />
          <span className="hr-skel hr-skel--line" />
        </div>
      </div>

      <div className="hr-progress" aria-hidden="true">
        <div className="hr-label">{tx.progress}</div>
        <div className="hr-bar"><span className="hr-skel hr-bar__fill" /></div>
      </div>

      <p className="pf-empty hr-note">{tx.note}</p>
    </div>
  );
}
