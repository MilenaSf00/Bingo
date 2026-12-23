import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Star, TreePine } from 'lucide-react';
import { card, letters, range, validId } from './domain/game';
export function Ticket({ id, name }: { id: number; name?: string }) {
  return (
    <figure className="ticket">
      <figcaption>Bingo 2026 · Natal em Família · Feliz Natal!</figcaption>
      <div className="ticket-frame">
        <div className="ticket-grid">
          {[...letters].map((l) => (
            <b key={l}>{l}</b>
          ))}
          {card(id).map((n) => (
            <span key={n}>
              {n || <Star aria-label="Casa livre" fill="currentColor" />}
            </span>
          ))}
        </div>
        <div className="ticket-id">
          <TreePine aria-hidden="true" />
          <strong>Série E · #{id}</strong>
          {name && <span>{name}</span>}
          <TreePine aria-hidden="true" />
        </div>
      </div>
    </figure>
  );
}
export function Cards({
  per,
  page,
  setPage,
  names,
  setNames,
  theme,
}: {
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
  const total = people * per;
  const valid =
    validId(start) &&
    validId(people) &&
    validId(start + total - 1) &&
    total <= 400;
  const ids = valid ? range(total).map((i) => start + i) : [];
  return (
    <>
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
      {valid ? (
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
            <Ticket id={start} name={names[start]} />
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
                      <Ticket id={id} name={names[id]} />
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
