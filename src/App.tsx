import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Settings,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  Printer,
  CircleHelp,
  Undo2,
  Shuffle,
  RotateCcw,
  Grid3X3,
  Trophy,
  AudioLines,
  X,
  TicketCheck,
  Dices,
  ChevronDown,
  TreePine,
  BellRing,
} from 'lucide-react';
import {
  balls,
  letters,
  levels,
  patterns,
  pickPattern,
  label,
  shuffle,
  missing,
  range,
  validId,
  type Pattern,
  type Series,
  newSeries,
  seriesLabel,
} from './domain/game';
import { Cards, PageSize, SeriesPicker } from './Cards';
import { voice, effect } from './voice';
import lines from './lines.json';
import './App.css';

function useLocal<T>(key: string, initial: T) {
  const [value, set] = useState<T>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null') ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      console.warn('Armazenamento indisponível');
    }
  }, [key, value]);
  return [value, set] as const;
}
function Diagram({ pattern }: { pattern: Pattern }) {
  return (
    <span aria-hidden="true" className="diagram">
      {range(25).map((i) => (
        <i
          key={i}
          style={{ animationDelay: i * 35 + 'ms' }}
          className={pattern.forms[0].includes(i) ? 'on' : ''}
        >
          {i === 12 ? '★' : ''}
        </i>
      ))}
    </span>
  );
}
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      className={
        title === 'Parabéns!'
          ? 'swap celebration'
          : title === 'Momento da troca'
            ? 'swap'
            : title === 'Rodada pronta'
              ? 'reveal'
              : ''
      }
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <h2>{title}</h2>
        <button aria-label="Fechar" onClick={close}>
          <X />
        </button>
      </header>
      {children}
    </dialog>
  );
}
function Swap({ finish, mute }: { finish: () => void; mute: boolean }) {
  const [time, set] = useState(50);
  useEffect(() => {
    let timer: number | undefined;
    function begin() {
      if (!mute) effect('clock');
      const end = Date.now() + 50000;
      timer = window.setInterval(() => {
        const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        set(remaining);
        if (!remaining) {
          clearInterval(timer);
          voice.stop();
        }
      }, 200);
    }
    if (mute) begin();
    else voice.speak(76, 1, begin);
    return () => clearInterval(timer);
  }, [mute]);
  return (
    <>
      <div className="bells" aria-hidden="true">
        ✦ <BellRing /> ✦
      </div>
      <p>
        Mantenha suas cartelas, troque com outro jogador ou pegue novas.
        Atualize os nomes se necessário.
      </p>
      <div role="timer">{time ? time + ' s' : 'Tempo encerrado'}</div>
      <progress aria-label="Tempo restante" value={time} max={50} />
      <button className="primary" onClick={finish}>
        Escolher padrão
      </button>
    </>
  );
}
type Winner = {
  round: number;
  id: number;
  name: string;
  pattern: string;
  series?: Series;
};
const defaults = {
  active: levels,
  page: 4,
  per: 4,
  repeats: 2,
  mute: false,
  animate: true,
  swap: false,
  theme: 'natal',
  snow: false,
};
const initial = {
  ready: false,
  round: 1,
  drawn: [] as number[],
  pattern: 0,
  winners: [] as Winner[],
};
export default function App() {
  const [config, save] = useLocal('bingo.options', defaults);
  const [game, setGame] = useLocal('bingo.round', initial);
  const [legacyNames] = useLocal<Record<number, string>>('bingo.names', {});
  const [names, setNames] = useLocal<Record<number, string>>(
    'bingo.names.E',
    {},
  );
  const [codes, setCodes] = useLocal<number[]>('bingo.codes', []);
  const [byCode, saveNames] = useLocal<Record<number, Record<number, string>>>(
    'bingo.names.codes',
    {},
  );
  const [series, setSeries] = useLocal<Series>('bingo.series', 'E');
  const [batch, setBatch] = useState<Series>('E');
  function remember(value: Series) {
    if (typeof value === 'number' && !codes.includes(value))
      setCodes([value, ...codes]);
  }
  function chooseBatch(value: Series) {
    remember(value);
    setBatch(value);
    setSeries(value);
  }
  function generate() {
    chooseBatch(newSeries(codes));
  }

  const [panel, show] = useState('');
  const [filter, setFilter] = useState('');
  const [id, setId] = useState(0);
  const [checked, setChecked] = useState(false);
  const [tv, setTv] = useState(false);
  const [randomChoice, setRandomChoice] = useState(false);
  const [pending, setPending] = useState(0);
  const { round, drawn, winners } = game;
  const pattern = patterns[game.pattern];
  const last = drawn.at(-1);
  const won = winners.some((w) => w.round === round);
  const name = (
    typeof series === 'number'
      ? byCode[series]
      : series === 'E'
        ? names
        : legacyNames
  )?.[id];
  const left = validId(id) ? missing(id, pattern, drawn, series) : null;
  const registered = winners.some(
    (w) =>
      w.id === id && w.round === round && (w.series ?? 'original') === series,
  );
  function checkCard(announce = false) {
    setId(0);
    setChecked(false);
    open('Conferir cartela');
    if (announce) say(87);
  }
  function verify() {
    voice.stop();
    setChecked(true);
    if (left !== 0 || registered) return;
    open('Parabéns!');
    if (!config.mute) effect('applause');
  }
  const options = patterns.filter(
    (p) => config.active.includes(p.level) && (!filter || filter === p.level),
  );
  function update(change: Partial<typeof defaults>) {
    save({ ...config, ...change });
  }
  function close() {
    voice.stop();
    show('');
  }
  function open(title: string) {
    voice.stop();
    setFilter('');
    if (title === 'Cartelas') generate();
    show(title);
    if (title === 'Escolher padrão' && !last) say(77);
  }
  function say(n: number, times = 1) {
    if (!config.mute) voice.speak(n, times);
  }
  function reveal(n: number) {
    setPending(0);
    setGame({ ...game, drawn: [...drawn, n] });
    say(n, config.repeats);
  }
  function draw() {
    if (pending) return reveal(pending);
    if (!last && !game.ready) return open('Escolher padrão');
    if (drawn.length === 75) return;
    voice.stop();
    const n = shuffle(
      balls.filter((n) => !drawn.includes(n)),
      Math.random,
    )[0];
    if (
      config.animate &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      if (!config.mute) effect('spin');
      setPending(n);
    } else reveal(n);
  }
  function undo() {
    if (won || pending || !last) return;
    voice.stop();
    setGame({ ...game, drawn: drawn.slice(0, -1) });
  }
  function choose(p: Pattern, random = false) {
    if (
      last &&
      p !== pattern &&
      !window.confirm(
        'Mudar para ' +
          p.name +
          '? As bolas sorteadas serão mantidas. Avise os jogadores antes de continuar.',
      )
    )
      return;
    const index = patterns.indexOf(p);
    setGame({ ...game, ready: true, pattern: index });
    if (last) return close();
    setRandomChoice(random);
    open('Rodada pronta');
    say(78 + index);
  }
  function firstDraw() {
    close();
    draw();
  }
  function next() {
    setGame({
      ...game,
      drawn: [],
      round: round + 1,
      ready: false,
      pattern: config.active.includes(pattern.level)
        ? game.pattern
        : patterns.findIndex((p) => config.active.includes(p.level)),
    });
    if (config.swap) {
      open('Momento da troca');
    } else {
      open('Escolher padrão');
      if (last) say(77);
    }
  }
  async function toggleTV() {
    if (tv) {
      setTv(false);
      if (document.fullscreenElement) await document.exitFullscreen();
    } else {
      setTv(true);
      try {
        await document.documentElement.requestFullscreen();
      } catch {
        console.info('Use F11 para tela cheia');
      }
    }
  }
  useEffect(() => {
    function fullscreen() {
      setTv(Boolean(document.fullscreenElement));
    }
    document.addEventListener('fullscreenchange', fullscreen);
    return () => document.removeEventListener('fullscreenchange', fullscreen);
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
      if (panel === 'Rodada pronta' && e.key.toLowerCase() === 's')
        return firstDraw();
      if (panel) return;
      if (
        (e.key === 'Escape' && pending) ||
        e.key.toLowerCase() === 's' ||
        (e.key === ' ' && e.target === document.body)
      ) {
        e.preventDefault();
        draw();
      }
      if (e.key.toLowerCase() === 'd') undo();
      if (e.key.toLowerCase() === 'r' && last && !pending)
        say(last, config.repeats);
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  const setPage = (page: number) => update({ page });
  return (
    <div
      className={
        config.theme +
        (tv ? ' tv' : '') +
        (config.snow && config.theme === 'natal' ? ' snow' : '')
      }
    >
      <header className="top">
        <nav>
          <h1>
            <TreePine /> Bingo
          </h1>
          <button disabled={!!pending} onClick={() => open('Cartelas')}>
            <Printer />
            Cartelas
          </button>
          <button disabled={!!pending} onClick={() => open('Como jogar')}>
            <CircleHelp />
            Como jogar
          </button>
          <button
            aria-label={config.mute ? 'Ativar voz' : 'Silenciar voz'}
            onClick={() => {
              voice.stop();
              update({ mute: !config.mute });
            }}
          >
            {config.mute ? <VolumeX /> : <Volume2 />}
          </button>
          <button
            aria-label="Configurações"
            disabled={!!pending}
            onClick={() => open('Configurações')}
          >
            <Settings />
          </button>
          <button aria-label="Modo TV" aria-pressed={tv} onClick={toggleTV}>
            {tv ? <Minimize /> : <Maximize />} TV
          </button>
        </nav>
      </header>
      <main>
        <header className="bar">
          <h2>Rodada {String(round).padStart(2, '0')}</h2>
          <button
            aria-label="Vencedores"
            disabled={!!pending}
            onClick={() => open('Vencedores')}
          >
            <Trophy />
          </button>
          <button disabled={!!pending} onClick={() => open('Nova rodada')}>
            <RotateCcw />
            Nova rodada
          </button>
          <button
            className="green"
            disabled={!!pending}
            onClick={() => checkCard()}
          >
            <TicketCheck />
            Conferir cartela
          </button>
          <button
            className="claim"
            disabled={!last || !!pending}
            onClick={() => checkCard(true)}
          >
            <Trophy />
            Deu bingo!
          </button>
        </header>
        <div className="layout">
          <section className="stage">
            <strong>
              {pending
                ? 'Sorteando…'
                : last
                  ? 'Última bola'
                  : 'Pronto para começar'}
            </strong>
            <div className="scene" aria-live="polite">
              {pending > 0 && (
                <div className="globe" aria-hidden="true">
                  {range(12).map((i) => (
                    <i key={i} />
                  ))}
                </div>
              )}
              <div
                key={pending || 0}
                className={'ball ' + (pending ? 'exit' : '')}
                onAnimationEnd={() => {
                  if (pending) reveal(pending);
                }}
              >
                {pending ? label(pending) : last ? label(last) : <span>★</span>}
              </div>
            </div>
            <button
              className="primary"
              disabled={drawn.length === 75}
              onClick={draw}
            >
              <Dices />
              {pending
                ? 'Pular animação'
                : drawn.length === 75
                  ? 'Globo vazio'
                  : !last && !game.ready
                    ? 'Preparar rodada'
                    : 'Sortear número'}
              <kbd aria-hidden="true">S</kbd>
            </button>
            <footer>
              <button disabled={!last || !!pending || won} onClick={undo}>
                <Undo2 />
                Desfazer
              </button>
              <button
                disabled={!last || !!pending || config.mute}
                onClick={() => last && say(last, config.repeats)}
              >
                <AudioLines />
                Repetir
              </button>
            </footer>
          </section>
          <section className="board">
            <header>
              <h2>
                <Grid3X3 />
                Painel de números
              </h2>
              <b>{drawn.length} / 75</b>
            </header>
            <div className="grid">
              {[...letters].map((l, i) => (
                <div key={l}>
                  <strong>{l}</strong>
                  {balls.slice(i * 15, i * 15 + 15).map((n) => (
                    <span
                      key={n}
                      aria-label={
                        label(n) +
                        (drawn.includes(n) ? ' sorteado' : ' disponível')
                      }
                      role="img"
                      className={
                        n === last ? 'latest' : drawn.includes(n) ? 'on' : ''
                      }
                    >
                      {n}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <div className="recent">
              <strong>Últimos sorteios</strong>
              {range(5).map((i) => (
                <b key={i}>
                  {drawn.at(-1 - i) ? label(drawn.at(-1 - i)!) : '—'}
                </b>
              ))}
            </div>
          </section>
          <section className="pattern">
            <Diagram pattern={pattern} />
            <div>
              <strong>Padrão da rodada</strong>
              <h2>
                {pattern.name} <small>{pattern.level}</small>
              </h2>
              {pattern.hint}
            </div>
            <button
              disabled={won || !!pending}
              onClick={() => open('Escolher padrão')}
            >
              {won ? 'Vitória confirmada' : 'Escolher padrão'}
              <ChevronDown />
            </button>
          </section>
        </div>
      </main>
      {panel && (
        <Modal
          key={panel}
          title={panel}
          close={
            panel === 'Momento da troca' ? () => open('Escolher padrão') : close
          }
        >
          {panel === 'Rodada pronta' && (
            <>
              <div className={config.animate ? 'animated' : ''}>
                <Diagram pattern={pattern} />
                <div>
                  <strong>
                    {randomChoice ? 'Padrão sorteado' : 'Padrão escolhido'} ·{' '}
                    {pattern.level}
                  </strong>
                  <h3>{pattern.name}</h3>
                  <p>{pattern.hint}</p>
                  <p>Todos estão prontos? Vamos sortear!</p>
                </div>
              </div>
              <footer>
                <button onClick={() => open('Escolher padrão')}>
                  Trocar padrão
                </button>
                <button className="primary" onClick={firstDraw}>
                  <Dices />
                  Sortear primeira bola
                </button>
              </footer>
            </>
          )}
          {panel === 'Escolher padrão' && (
            <>
              <p>
                {last
                  ? 'Você pode mudar o padrão mantendo as bolas já sorteadas.'
                  : lines[77]}
              </p>
              <label>
                Nível
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="">Todos os ativos</option>
                  {config.active.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </label>
              <button
                className="primary"
                onClick={() =>
                  choose(
                    pickPattern(filter ? [filter] : config.active, Math.random),
                    true,
                  )
                }
              >
                <Shuffle />
                Sortear padrão
              </button>
              {options.map((p) => (
                <button
                  className="choice"
                  key={p.name}
                  onClick={() => choose(p)}
                >
                  <Diagram pattern={p} />
                  <span>
                    {p.name} · {p.level}
                    <br />
                    {p.hint}
                  </span>
                </button>
              ))}
            </>
          )}
          {panel === 'Nova rodada' && (
            <>
              <p>
                Limpar os sorteios da rodada {round}? As cartelas e os
                vencedores registrados serão mantidos.
              </p>
              <button className="primary" onClick={next}>
                Confirmar nova rodada
              </button>
            </>
          )}
          {panel === 'Momento da troca' && (
            <Swap mute={config.mute} finish={() => open('Escolher padrão')} />
          )}
          {panel === 'Cartelas' && (
            <Cards
              per={config.per}
              page={config.page}
              setPage={setPage}
              series={batch}
              codes={codes}
              choose={chooseBatch}
              generate={generate}
              names={typeof batch === 'number' ? (byCode[batch] ?? {}) : names}
              setNames={
                typeof batch === 'number'
                  ? (v) => saveNames({ ...byCode, [batch]: v })
                  : setNames
              }
              theme={config.theme}
            />
          )}
          {panel === 'Conferir cartela' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                verify();
              }}
            >
              <p>
                Rodada {round} · {pattern.name}
              </p>
              <SeriesPicker
                verify
                codes={codes}
                series={series}
                choose={(value) => {
                  setChecked(false);
                  remember(value);
                  setSeries(value);
                }}
              />
              <label>
                ID da cartela
                <input
                  required
                  autoFocus
                  type="number"
                  min="1"
                  max="999999"
                  value={id || ''}
                  onChange={(e) => {
                    setChecked(false);
                    setId(+e.target.value);
                  }}
                />
              </label>
              <p role="status">
                {name}{' '}
                {!checked
                  ? null
                  : registered
                    ? 'Vitória já registrada nesta rodada.'
                    : left === null
                      ? 'Digite um ID de 1 a 999999'
                      : left === 0
                        ? 'Bingo!'
                        : left === 1
                          ? 'Falta 1 número'
                          : 'Faltam ' + left + ' números'}
              </p>
              <button className="primary" type="submit">
                Verificar cartela
              </button>
              <button className="resume" type="button" onClick={close}>
                Voltar à rodada
              </button>
            </form>
          )}
          {panel === 'Parabéns!' && left === 0 && (
            <>
              <div className="bells" aria-hidden="true">
                ✦ <Trophy /> ✦
              </div>
              <h3>Você tem sorte!</h3>
              <p>
                {name && name + ' · '}
                {seriesLabel(series)} #{id} · {pattern.name}
              </p>
              {registered ? (
                <p role="status">Vitória registrada!</p>
              ) : (
                <button
                  className="primary"
                  onClick={() => {
                    voice.stop();
                    setGame({
                      ...game,
                      winners: [
                        ...winners,
                        { round, id, name, series, pattern: pattern.name },
                      ],
                    });
                  }}
                >
                  Confirmar vencedor
                </button>
              )}
              <button className="resume" onClick={() => checkCard()}>
                Conferir outra cartela
              </button>
            </>
          )}
          {panel === 'Vencedores' &&
            (winners.length ? (
              winners.map((w) => (
                <p key={w.round + '-' + w.series + '-' + w.id}>
                  Rodada {w.round} · {w.pattern} · {seriesLabel(w.series)} #
                  {w.id} {w.name}
                </p>
              ))
            ) : (
              <p>Nenhuma vitória registrada.</p>
            ))}
          {panel === 'Como jogar' && (
            <>
              <h3>1. Prepare as cartelas</h3>
              <p>
                Distribua a mesma quantidade para cada pessoa. A estrela central
                já conta como marcada. Se a troca estiver ativa, todos têm 50
                segundos para manter, trocar ou pegar novas cartelas entre
                rodadas.
              </p>
              <h3>2. Escolha o objetivo</h3>
              <p>
                Escolha ou sorteie um padrão e mostre o desenho a todos. Se
                mudar o padrão no meio da rodada, avise o grupo. As bolas
                anteriores continuam valendo.
              </p>
              <Diagram pattern={patterns[0]} />
              <p>
                Exemplo de linha horizontal. Vale qualquer linha completa. Na
                linha do meio bastam quatro números e a estrela. Para uma
                diagonal, vale qualquer uma das duas. Para o X, complete ambas.
              </p>
              <h3>3. Marque e confira</h3>
              <p>
                São 75 bolas sem repetição. Ao ouvir B-12, procure o 12 na
                coluna B. Ao completar o padrão, grite Bingo! O anfitrião clica
                em “Deu bingo!”, digita o ID e seleciona “Verificar cartela”. Se
                faltar algum número, continue sem penalidade. Se estiver
                completa, confirme a vitória.
              </p>
              <h3>4. E se houver empate?</h3>
              <p>
                Confira cada ID antes de sortear outra bola. Registre todas as
                vitórias válidas. O desempate é manual. Combinem antes se vão
                dividir o prêmio ou sortear um número diferente para cada pessoa
                empatada, com vitória do maior número.
              </p>
              <h3>Controles</h3>
              <p>
                Escolha o padrão antes do primeiro sorteio. Use S para sortear
                ou pular, D para desfazer e R para repetir. Após confirmar um
                vencedor, o sorteio não pode ser desfeito.
              </p>
              <button
                className="primary"
                disabled={config.mute}
                onClick={() => say(0)}
              >
                {config.mute ? 'Voz silenciada' : 'Ouvir explicação'}
              </button>
            </>
          )}
          {panel === 'Configurações' && (
            <>
              <fieldset>
                <legend>Níveis ativos</legend>
                {levels.map((l) => {
                  const active = config.active.includes(l);
                  return (
                    <label key={l}>
                      <input
                        type="checkbox"
                        checked={active}
                        disabled={active && config.active.length === 1}
                        onChange={() => {
                          const nextLevels = active
                            ? config.active.filter((a) => a !== l)
                            : [...config.active, l];
                          update({ active: nextLevels });
                          if (!last && !nextLevels.includes(pattern.level))
                            setGame({
                              ...game,
                              ready: false,
                              pattern: patterns.findIndex((p) =>
                                nextLevels.includes(p.level),
                              ),
                            });
                        }}
                      />
                      {l}
                    </label>
                  );
                })}
              </fieldset>
              {last && <p>Alterar os níveis não muda o padrão em andamento.</p>}
              <label>
                Tema
                <select
                  value={config.theme}
                  onChange={(e) => update({ theme: e.target.value })}
                >
                  <option value="natal">Natal</option>
                  <option value="classic">Clássico</option>
                </select>
              </label>
              {(['repeats', 'per'] as const).map((k) => (
                <label key={k}>
                  {k === 'per' ? 'Cartelas por pessoa' : 'Repetições da voz'}
                  <select
                    value={config[k]}
                    onChange={(e) => update({ [k]: +e.target.value })}
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              ))}
              <PageSize page={config.page} setPage={setPage} />
              {(['animate', 'swap', 'snow'] as const).map((k) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={config[k]}
                    onChange={() => update({ [k]: !config[k] })}
                  />
                  {
                    {
                      animate: 'Animar globo',
                      swap: 'Troca entre rodadas',
                      snow: 'Neve no tema Natal',
                    }[k]
                  }
                </label>
              ))}
              <button className="green" onClick={close}>
                Concluir
              </button>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
