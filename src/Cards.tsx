import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Star, TreePine } from 'lucide-react';
import {
  card,
  seriesLabel,
  type Series,
  letters,
  range,
  validId,
} from './domain/game';
export function Ticket({
  id,
  name,
  series,
}: {
  series: Series;
  id: number;
  name?: string;
}) {
  return (
    <figure className="ticket">
      <figcaption>Bingo 2026 · Natal em Família · Feliz Natal!</figcaption>
      <div className="ticket-frame">
        <div className="ticket-grid">
          {[...letters].map((l) => (
            <b key={l}>{l}</b>
          ))}
          {card(id, series).map((n) => (
            <span key={n}>
              {n || <Star aria-label="Casa livre" fill="currentColor" />}
            </span>
          ))}
        </div>
        <div className="ticket-id">
          <TreePine aria-hidden="true" />
          <strong>
            {seriesLabel(series)} · #{id}
          </strong>
          {name && <span>{name}</span>}
          <TreePine aria-hidden="true" />
        </div>
      </div>
    </figure>
  );
}
export function Cards({
  series,
  generate,
  choose,
  codes,
  per,
  page,
  setPage,
  names,
  setNames,
  theme,
}: {
  series: Series;
  generate: () => void;
  choose: (s: Series) => void;
  codes: number[];
  per: number;
  page: number;
  setPage: (n: number) => void;
  names: Record<number, string>;
  setNames: (v: Record<number, string>) => void;
  theme: string;
}) {
  const [start, setStart] = useState(1);
  const [people, setPeople] = useState(1);
  const [eco, setEco] = useState(false);
  const [entering, setEntering] = useState(false);
  const total = people * per;
  const valid =
    validId(start) &&
    validId(people) &&
    validId(start + total - 1) &&
    total <= 400;
  const ids = valid ? range(total).map((i) => start + i) : [];
  return (
    <>
      <button
        onClick={() => {
          setEntering(false);
          generate();
        }}
      >
        Sortear nova série
      </button>
      <SeriesPicker
        key={series}
        onManual={setEntering}
        series={series}
        codes={codes}
        choose={choose}
      />
      <p>
        Para reimprimir ou continuar um lote, selecione a série da cartela.
        Imprimir mantém os números.
      </p>
      <label>
        Primeiro ID
        <input
          type="number"
          min="1"
          value={start || ''}
          onChange={(e) => setStart(+e.target.value)}
        />
      </label>
      <label>
        Jogadores ({per} cartelas por pessoa)
        <input
          type="number"
          min="1"
          value={people || ''}
          onChange={(e) => setPeople(+e.target.value)}
        />
      </label>
      <PageSize page={page} setPage={setPage} />
      <label>
        <input type="checkbox" checked={eco} onChange={() => setEco(!eco)} />{' '}
        Impressão econômica
      </label>
      {entering ? null : valid ? (
        <>
          <button className="primary" onClick={() => window.print()}>
            Imprimir {total} · IDs {start} a {start + total - 1}
          </button>
          <details>
            <summary>Nomes por ID (opcional)</summary>
            <p>Revise após trocas de cartelas.</p>
            {ids.map((id) => (
              <label key={id}>
                #{id}
                <input
                  maxLength={20}
                  value={names[id] ?? ''}
                  onChange={(e) => setNames({ ...names, [id]: e.target.value })}
                />
              </label>
            ))}
          </details>
          <div className={eco ? 'eco' : ''}>
            <Ticket series={series} id={start} name={names[start]} />
          </div>
          {createPortal(
            <div className={'print ' + theme + (eco ? ' eco' : '')}>
              {range(Math.ceil(total / page)).map((i) => (
                <section
                  key={i}
                  style={{
                    gridTemplateColumns: page <= 2 ? '1fr' : '1fr 1fr',
                    gridTemplateRows:
                      'repeat(' + (page <= 2 ? page : page / 2) + ',1fr)',
                  }}
                >
                  {ids.slice(i * page, (i + 1) * page).map((id) => (
                    <div key={id}>
                      <Ticket series={series} id={id} name={names[id]} />
                    </div>
                  ))}
                </section>
              ))}
            </div>,
            document.body,
          )}
        </>
      ) : (
        <p role="alert">
          Use IDs inteiros de 1 a 999999 e até 400 cartelas por lote.
        </p>
      )}
    </>
  );
}
export function PageSize({
  page,
  setPage,
}: {
  page: number;
  setPage: (n: number) => void;
}) {
  return (
    <label>
      Cartelas por página
      <select value={page} onChange={(e) => setPage(+e.target.value)}>
        {[1, 2, 4, 6, 8].map((n) => (
          <option key={n}>{n}</option>
        ))}
      </select>
    </label>
  );
}

export function SeriesPicker({
  series,
  codes,
  choose,
  verify = false,
  onManual,
}: {
  series: Series;
  codes: number[];
  choose: (value: Series) => void;
  verify?: boolean;
  onManual?: (active: boolean) => void;
}) {
  const [manual, setManual] = useState(false);
  return (
    <>
      <label>
        {verify ? 'Série impressa' : 'Série do lote'}
        <select
          value={manual ? 'manual' : series}
          onChange={(e) => {
            const value = e.target.value;
            setManual(value === 'manual');
            onManual?.(value === 'manual');
            if (value !== 'manual')
              choose(
                value === 'E' || value === 'original' ? value : Number(value),
              );
          }}
        >
          {codes.map((code) => (
            <option key={code} value={code}>
              {seriesLabel(code)}
            </option>
          ))}
          <option value="manual">Digitar outra série</option>
          <option value="E">Série E</option>
          {verify && <option value="original">Sem série (antiga)</option>}
        </select>
      </label>
      {manual && (
        <label>
          Código de 9 dígitos
          <input
            required
            inputMode="numeric"
            pattern="[1-9][0-9]{8}"
            maxLength={9}
            onChange={(e) => {
              if (/^[1-9][0-9]{8}$/.test(e.target.value)) {
                setManual(false);
                onManual?.(false);
                choose(Number(e.target.value));
              }
            }}
          />
        </label>
      )}
    </>
  );
}
