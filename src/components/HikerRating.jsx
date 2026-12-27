import React from 'react';
import { useT } from '../i18n/I18nProvider';
import '../styles/HikerRating.css';

// Planinarski rejting na stranici profila: svaki planinar dobija svoj "karakter"
// na osnovu kilometara predjenih na rutama snimljenim trackingom.
// Podatke racuna backend (HikerRating) i salje ih kao userDetails.rating:
// { level, key, name, km, next_key, next_name, km_to_next, progress }.
// Dok podaci ne stignu (ili ako backend jos nije deployovan), prikazuje se placeholder.

const TEXTS = {
  sr: {
    title: 'Planinarski rejting',
    soon: 'Uskoro',
    character: 'Tvoj karakter',
    progress: 'Napredak do sledećeg nivoa',
    note: 'Uskoro ćeš na osnovu svojih ruta i pređenih kilometara dobiti svoj planinarski karakter.',
    tracked: (km) => `${km} km snimljeno trackingom`,
    toNext: (km, name) => `Još ${km} km do nivoa „${name}“`,
    almost: (name) => `Samo još malo do nivoa „${name}“`,
    first: 'Snimi svoju prvu turu i napusti kauč!',
    top: 'Najviši nivo je dostignut. Svaka čast!',
    hint: 'Računaju se samo rute snimljene praćenjem u aplikaciji.',
    allLevels: 'Svi karakteri',
  },
  en: {
    title: 'Hiker rating',
    soon: 'Coming soon',
    character: 'Your character',
    progress: 'Progress to next level',
    note: "Soon you'll get your hiker character based on your routes and distance covered.",
    tracked: (km) => `${km} km recorded with tracking`,
    toNext: (km, name) => `${km} km to “${name}”`,
    almost: (name) => `Almost at “${name}”`,
    first: 'Record your first hike and leave the couch!',
    top: "You've reached the top level. Well done!",
    hint: 'Only routes recorded with in-app tracking count.',
    allLevels: 'All characters',
  },
};

// Nivoi redom (isti kljucevi i granice kao HikerRating na backendu).
// Emoji je rezerva dok slika iz public/img/ratings/<kljuc>.png ne postoji.
const LEVEL_LIST = [
  { key: 'lenjivac', emoji: '🦥', sr: 'Lenjivac sa kauča', en: 'Couch sloth', range: '0 km' },
  { key: 'puz', emoji: '🐌', sr: 'Puž avanturista', en: 'Adventurous snail', range: '0–10 km' },
  { key: 'kornjaca', emoji: '🐢', sr: 'Kornjača sa rancem', en: 'Turtle with a backpack', range: '10–50 km' },
  { key: 'veverica', emoji: '🐿️', sr: 'Veverica planinar', en: 'Mountaineer squirrel', range: '50–100 km' },
  { key: 'pika', emoji: '🐭', sr: 'Alpska pika', en: 'Alpine pika', range: '100–200 km' },
  { key: 'divokoza', emoji: '🐐', sr: 'Divokoza na kofeinu', en: 'Chamois on caffeine', range: '200–500 km' },
  { key: 'vuk', emoji: '🐺', sr: 'Vuk samotnjak sa vrhova', en: 'Lone wolf of the peaks', range: '500–1000 km' },
  { key: 'orao', emoji: '🦅', sr: 'Orao iznad oblaka', en: 'Eagle above the clouds', range: '1000+ km' },
];
const LEVELS = Object.fromEntries(LEVEL_LIST.map((l) => [l.key, l]));

const levelName = (key, srName, lang) =>
  (lang === 'en' && LEVELS[key]?.en) || srName || key;

const fmtKm = (km, lang) =>
  Number(km || 0).toLocaleString(lang === 'en' ? 'en-US' : 'sr-Latn-RS', { maximumFractionDigits: 1 });

export default function HikerRating({ rating }) {
  const { lang } = useT();
  const tx = TEXTS[lang] || TEXTS.sr;

  if (!rating || !rating.key) {
    return <HikerRatingPlaceholder tx={tx} />;
  }

  const name = levelName(rating.key, rating.name, lang);
  const nextName = rating.next_key ? levelName(rating.next_key, rating.next_name, lang) : null;
  const percent = Math.round((rating.progress || 0) * 100);

  let progressText;
  if (!nextName) progressText = tx.top;
  else if (rating.level === 0) progressText = tx.first;
  else if ((rating.km_to_next || 0) < 0.1) progressText = tx.almost(nextName);
  else progressText = tx.toNext(fmtKm(rating.km_to_next, lang), nextName);

  return (
    <div className="pf-card hr-card">
      <div className="pf-card-head">
        <h3 className="pf-card-title" style={{ margin: 0 }}>{tx.title}</h3>
        <span className="hr-level">{rating.level + 1}/{LEVEL_LIST.length}</span>
      </div>

      <div className="hr-character">
        <LevelAvatar levelKey={rating.key} />
        <div className="hr-character__body">
          <div className="hr-label">{tx.character}</div>
          <div className="hr-name">{name}</div>
          <div className="hr-sub">{tx.tracked(fmtKm(rating.km, lang))}</div>
        </div>
      </div>

      <div className="hr-progress">
        <div className="hr-label">{tx.progress}</div>
        <div
          className="hr-bar"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={tx.progress}
        >
          <span className="hr-bar__fill hr-bar__fill--real" style={{ width: `${percent}%` }} />
        </div>
        <div className="hr-sub">{progressText}</div>
      </div>

      <div className="hr-collection">
        <div className="hr-label">{tx.allLevels}</div>
        <ol className="hr-collection__list">
          {LEVEL_LIST.map((l, i) => {
            const state = i < rating.level ? 'done' : i === rating.level ? 'current' : 'locked';
            const label = `${lang === 'en' ? l.en : l.sr} · ${l.range}`;
            return (
              <li key={l.key} className={`hr-collection__item hr-collection__item--${state}`} title={label}>
                <LevelAvatar levelKey={l.key} small />
                <span className="hr-sr-only">{label}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="pf-empty hr-note">{tx.hint}</p>
    </div>
  );
}

// Slika nivoa iz public/img/ratings/<kljuc>.png; dok slika ne postoji (ili ne uspe
// da se ucita) prikazuje se emoji.
function LevelAvatar({ levelKey, small = false }) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [levelKey]);

  if (failed) {
    return (
      <div className={`hr-emblem hr-emblem--active${small ? ' hr-emblem--small' : ''}`} aria-hidden="true">
        {LEVELS[levelKey]?.emoji || '⛰️'}
      </div>
    );
  }
  return (
    <img
      className={small ? 'hr-avatar-img hr-avatar-img--small' : 'hr-avatar-img'}
      src={`/img/ratings/${levelKey}.png`}
      alt=""
      aria-hidden="true"
      loading={small ? 'lazy' : 'eager'}
      onError={() => setFailed(true)}
    />
  );
}

function HikerRatingPlaceholder({ tx }) {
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
