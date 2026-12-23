# Bingo: Requisitos, Regras de Negócio e Backlog

*Projeto de portfólio · Documento v0.2 · 23/12/2026 · Autora: Milena Soares Ferreira*

## 1. Visão geral

O Bingo é um sistema para conduzir partidas de bingo (75 bolas, formato B-I-N-G-O) em família ou com amigos. Um **host** sorteia os números em uma tela grande (TV), uma voz de IA anuncia cada número com as gírias tradicionais do bingo, e os **jogadores** jogam com cartelas impressas ou, na versão 2, pelo próprio celular.

**Objetivos do projeto**

- Entregar um sorteador de bingo divertido e fácil de usar na TV.
- Praticar e demonstrar boas práticas de engenharia de software: separação de domínio e interface, testes automatizados, CI/CD, Git com Conventional Commits, documentação e decisões registradas.
- Servir como projeto de portfólio, com histórico de versões (v1.0.0 e v2.0.0).

## 2. Escopo

**Versão 1 (jogo físico, sem backend)**

- Sorteio, painel do host, padrões com níveis, nova rodada.
- Geração e impressão de cartelas com ID e conferência pelo host.
- Voz que fala os números e as gírias, e tutorial de como jogar.
- Configuração da partida, modo TV e funcionamento offline.

**Versão 2 (jogo pelo celular, com backend)**

- Criar partida, entrar por QR code e receber uma cartela com ID.
- Marcar números por toque, apertar BINGO e o host ver quem fez bingo.
- Sincronização em tempo real entre host e jogadores.

## 3. Perfis de usuário

- **Host:** conduz a partida, escolhe o padrão, sorteia, confere cartelas e anuncia vencedores. Usa um notebook ligado à TV ou coloca o link da vercel na TV smart.
- **Jogador com bingo impresso (papel):** recebe suas cartelas impressas (padrão 4), marca à mão e grita bingo.
- **Jogador (celular, v2):** entra pelo QR code, recebe cartelas digitais e marca por toque.

## 4. Requisitos funcionais

Prioridade no padrão MoSCoW: **M** (deve), **S** (deveria), **C** (pode).

**Sorteio e painel do host**

- **RF01 (M, v1):** sortear números de 1 a 75 sem repetir.
- **RF02 (M, v1):** exibir a letra e o número sorteado em grande destaque (ex.: G-52), legível de longe na TV.
- **RF03 (S, v1):** exibir o quadro com os 75 números marcando os já sorteados e os últimos sorteados. A voz em IA falar os números, e repetir 2x
- **RF04 (S, v1):** desfazer o último sorteio, caso tenha sido feito por engano.
- **RF05 (M, v1):** iniciar uma nova rodada com um clique, com confirmação para não zerar sem querer.

**Padrões e níveis**

- **RF06 (M, v1):** o host escolhe o padrão da rodada entre os disponíveis.
- **RF07 (M, v1):** o host pode pedir que o sistema sorteie o padrão da rodada, opcionalmente dentro de um nível.
- **RF08 (M, v1):** cada padrão tem nível fácil, médio ou difícil.
- **RF09 (M, v1):** cada padrão mostra um desenho 5x5 e uma explicação curta.

**Cartelas e conferência**

- **RF10 (M, v1):** gerar cartelas em lote, prontas para impressão, cada uma com ID. O host escolhe quantas cartelas imprimir por página: 1, 2, 4 (padrão), 6 ou 8, e o layout se ajusta à página, com linhas de corte entre as cartelas.
- **RF11 (M, v1):** conferir uma cartela pelo ID e informar se completou o padrão da rodada ou quantos números faltam.
- **RF12 (S, v1):** o host pode, se quiser, associar nomes aos IDs das cartelas para saber quem fez bingo no jogo de papel. No modo de troca (RF26) essa associação pode ficar desatualizada.
- **RF29 (S, v1):** opção de impressão em versão econômica, com fundo branco e borda simples, para gastar menos tinta.

**Voz e tutorial**

- **RF13 (M, v1):** uma voz de IA anuncia o número sorteado, repetindo duas vezes (repetição configurável).
- **RF14 (M, v1):** a voz também fala as gírias e rimas tradicionais do bingo associadas aos números.
- **RF15 (M, v1):** painel “Como jogar” com um exemplo visual e a voz explicando de forma didática.
- **RF16 (S, v1):** silenciar a voz e repetir o último número.

**Configuração**

- **RF17 (M, v1):** tela para configurar a partida (níveis ativos, repetições da voz, cartelas por pessoa, cartelas por página, modo de troca, tema e animação).
- **RF25 (M, v1):** cada jogador recebe a mesma quantidade de cartelas, configurável de 1 a 4 (padrão 4).
- **RF26 (C, v1):** modo opcional de troca: antes de cada rodada, cada jogador escolhe manter as cartelas, trocar com outro jogador ou pegar novas, com uma tela “Momento da troca” com cronômetro e aviso por voz. No celular (v2) as opções são manter ou pegar novas.

**Visual e animação**

- **RF27 (M, v1):** ao sortear, o painel mostra a animação de um globo de bingo girando, de onde sai uma bola com letra e número (2 a 3 segundos). Depois da animação, a voz anuncia o número. A animação pode ser pulada com um clique ou tecla e desligada na configuração.
- **RF28 (S, v1):** o visual segue um tema configurável, com “Natal” como padrão (vermelho, verde, dourado e branco; bolas de árvore de Natal no globo; neve leve opcional), aplicado ao painel e às cartelas. A decoração fica ao fundo e na borda, nunca atrás dos números.

**Jogo pelo celular (versão 2)**

- **RF18 (M, v2):** o host cria uma partida e o sistema gera um código e um QR code.
- **RF19 (M, v2):** o jogador escaneia o QR code, informa um nome e recebe suas cartelas (padrão 4), cada uma com ID único na partida.
- **RF20 (M, v2):** o jogador marca números tocando nas cartelas e alterna entre elas por abas ou deslize lateral.
- **RF21 (S, v2):** o padrão da rodada aparece sincronizado no celular, com opção de ver ou esconder o destaque.
- **RF22 (M, v2):** o jogador aperta BINGO e o host é avisado em tempo real com nome do jogador e ID da cartela.
- **RF23 (M, v2):** o servidor valida o bingo contra os números realmente sorteados e o host confirma ou rejeita.
- **RF24 (S, v2):** reconexão: se o jogador recarregar a página, recupera a mesma cartela e as marcações.

## 5. Requisitos não funcionais

- **RNF01 Desempenho:** sorteio e interface respondem em menos de 100 ms em um notebook comum.
- **RNF02 Offline (v1):** a versão 1 funciona sem internet depois de carregada (PWA).
- **RNF03 Legibilidade na TV:** número sorteado com fonte muito grande e contraste mínimo AA.
- **RNF04 Acessibilidade:** uso completo por teclado, rótulos para leitores de tela, opção de silenciar a voz.
- **RNF05 Responsividade:** a interface do jogador funciona em celulares com 360 px de largura ou mais.
- **RNF06 Testabilidade:** regras do jogo em funções puras, com cobertura de testes alta no domínio.
- **RNF07 Manutenibilidade:** domínio separado da interface, tipagem estática e lint no CI.
- **RNF08 Segurança (v2):** o servidor é a fonte da verdade dos sorteios e da validação de bingo; entrada de dados validada; limite de jogadores por partida.
- **RNF09 Portabilidade:** funciona nos navegadores atuais (Chrome, Edge, Firefox, Safari).
- **RNF10 Custo:** o dia do jogo não deve gerar custo nem depender de serviços pagos (áudios pré-gerados).
- **RNF11 Animações:** as animações respeitam a preferência de “reduzir movimento” do sistema e rodam de forma fluida em navegadores de smart TV, usando CSS e SVG leves. O jogo funciona por completo sem elas.

## 6. Regras de negócio

- **RN01:** a cartela tem 5x5 casas. A coluna B usa números de 1 a 15, I de 16 a 30, N de 31 a 45, G de 46 a 60 e O de 61 a 75.
- **RN02:** a casa central é livre e conta como marcada. Os outros 24 números da cartela são únicos.
- **RN03:** uma cartela é gerada de forma determinística a partir do ID: o mesmo ID sempre gera a mesma cartela.
- **RN04:** no jogo pelo celular, o servidor garante que não existam dois jogadores com o mesmo ID na mesma partida.
- **RN05:** a letra de um número é definida pela sua faixa (RN01).
- **RN06:** nenhum número é sorteado duas vezes na mesma rodada. Ao iniciar nova rodada, os 75 números voltam ao globo.
- **RN07:** uma cartela só vence se todas as casas do padrão estiverem marcadas com números efetivamente sorteados na rodada (ou a casa livre).
- **RN08:** padrões com mais de uma forma (linha horizontal, linha vertical, diagonal) vencem se qualquer uma das formas for completada.
- **RN09:** uma cartela vale para todas as rodadas da partida, a menos que o modo de troca de cartelas esteja ativo (RF26).
- **RN10:** a voz repete cada número a quantidade de vezes configurada (padrão: 2).
- **RN11:** o bingo só é considerado válido depois de conferido pelo host (no papel, pelo ID; no celular, pela validação do servidor e confirmação do host).
- **RN12 (proposta):** se duas ou mais cartelas completarem o padrão no mesmo sorteio, os que bateram bingo vão desempatar, na roleta é sorteado um numero pra cada e e o numero maior ganha o premio.
- **RN13 (proposta):** se ninguém completar o padrão, o sorteio continua até esgotar os 75 números. Com o padrão de cartela cheia, sempre haverá vencedor.
- **RN14 (proposta):** bingo falso rejeitado pelo host não penaliza o jogador, que continua na rodada.
- **RN15:** todas as cartelas têm o mesmo valor no jogo, então a distribuição entre os jogadores é livre (padrão: 4 cartelas por pessoa).

**Padrões e níveis (proposta, ajustável)**

- **Fácil:** linha horizontal, linha vertical, diagonal.
- **Médio:** quatro cantos, T, L.
- **Difícil:** X, moldura, cartela cheia.

## 7. Decisões de arquitetura

As decisões abaixo viram ADRs curtos no repositório (pasta docs/adr).

- **ADR-001: domínio separado da interface.** Sorteio, geração de cartela e verificação de padrão são funções puras e tipadas, sem dependência de React ou do navegador. A interface só chama o domínio.
- **ADR-002: versão 1 sem backend.** O sorteio é lógica local e não exige API. O backend só é necessário para sincronizar celulares e garantir IDs únicos na versão 2.
- **ADR-003: gerador de números injetável.** A função de embaralhar recebe o gerador aleatório por parâmetro, o que permite testes determinísticos e cartelas reproduzíveis por ID.
- **ADR-004: voz por interface.** Um serviço de voz com duas implementações: voz do navegador (padrão de reserva) e áudios pré-gerados por TTS de IA, guardados no projeto. Assim o jogo não depende de internet nem de chave de API no dia.
- **ADR-005 (em aberto): tempo real na versão 2.** Comparar Supabase (Postgres + Realtime, menos código) com FastAPI + WebSocket + PostgreSQL em Docker (mais aprendizado de backend).
- **ADR-006: tema por variáveis de design.** Cores, bolas, bordas e decoração ficam em tokens (variáveis CSS) por tema. Trocar de tema não mexe nos componentes, e “Natal” é o primeiro tema.

## 8. Stack proposta

- **Front-end:** React, TypeScript e Vite.
- **Testes:** Vitest e Testing Library para domínio e componentes; Playwright para o fluxo principal.
- **Qualidade:** ESLint, Prettier e EditorConfig.
- **CI/CD:** GitHub Actions (lint, testes e build) com deploy automático em Vercel ou GitHub Pages.
- **Offline:** PWA com service worker.
- **QR code:** biblioteca pronta no front-end.
- **Versão 2:** Supabase ou FastAPI + WebSocket, PostgreSQL e Docker.

## 9. Processo e qualidade

- **Git:** branch por funcionalidade, pull request mesmo trabalhando sozinha, merge com revisão própria usando checklist.
- **Commits:** Conventional Commits em português e mensagens curtas. Exemplos: `feat: sorteio sem repetição`, `test: cobre geração de cartela por ID`, `fix: corrige faixa da coluna O`, `docs: adiciona ADR de voz`.
- **Issues e milestones:** uma issue por item do backlog, com critérios de aceite, ligadas ao milestone da versão.
- **Definição de pronto:** código com tipos, lint sem erros, testes passando no CI, critérios de aceite atendidos, documentação atualizada.
- **Versionamento:** SemVer com tags (v1.0.0, v2.0.0) e CHANGELOG.
- **Documentação:** README com GIF, como rodar e decisões; requisitos neste documento; ADRs.

**Testes essenciais do domínio**

- Toda cartela tem 24 números únicos mais a casa livre.
- Cada coluna respeita sua faixa de números.
- O mesmo ID gera sempre a mesma cartela.
- 75 sorteios consecutivos não repetem número.
- Cada padrão é detectado quando completo e não é detectado quando falta uma casa.

## 10. Backlog por milestone

### M0: Fundação (v1)

- [x] Criar repositório, licença e README inicial
- [x] Configurar Vite, React e TypeScript
- [x] Configurar ESLint, Prettier e EditorConfig
- [x] Configurar Vitest
- [x] Pipeline no GitHub Actions: lint, testes e build
- [x] Deploy automático da branch principal
- [x] Criar templates de issue e de pull request, e labels

### M1: Domínio e testes (v1)

- [ ] Sorteio sem repetição com gerador aleatório injetável (RF01, RN06)
- [ ] Função letra por número (RN05)
- [ ] Gerador de cartela determinístico por ID (RN01, RN02, RN03)
- [ ] Catálogo de padrões com níveis e desenhos (RF08, RF09)
- [ ] Verificador de padrão, incluindo padrões com várias formas (RN07, RN08)
- [ ] Sorteio do padrão da rodada por nível (RF07)
- [ ] Suíte de testes do domínio com os casos essenciais

*Critérios de aceite do verificador de padrão:* retorna vitória só com todas as casas do padrão marcadas; a casa livre conta; informa quantas casas faltam para o padrão mais próximo.

### M2: Painel do host (v1)

- [ ] Tela de sorteio com letra e número em grande destaque (RF02, RNF03)
- [ ] Quadro com os 75 números e últimos sorteados (RF03)
- [ ] Seletor de padrão, nível e botão de sortear padrão (RF06, RF07)
- [ ] Mini desenho e explicação do padrão (RF09)
- [ ] Desfazer último sorteio (RF04)
- [ ] Nova rodada com confirmação (RF05)
- [ ] Atalhos de teclado
- [ ] Tokens de tema e tema natalino do painel (RF28, ADR-006)
- [ ] Animação do globo ao sortear, com opção de pular e de desligar (RF27, RNF11)

*Critérios de aceite do destaque:* número legível a 4 metros em uma TV de 40 polegadas; contraste AA.

### M3: Cartelas e conferência (v1)

- [ ] Geração de cartelas em lote por faixa de IDs (RF10)
- [ ] Layout de impressão em A4 com escolha de 1, 2, 4, 6 ou 8 cartelas por página e linhas de corte (RF10)
- [ ] Tela de conferência por ID (RF11)
- [ ] Tabela opcional de ID para nome (RF12)
- [ ] Registro dos vencedores de cada rodada
- [ ] Cartela natalina e versão econômica de impressão (RF28, RF29)

### M4: Voz e tutorial (v1)

- [ ] Interface de serviço de voz com implementação do navegador (RF13, ADR-004)
- [ ] Repetir o número 2x, configurável (RN10)
- [ ] Banco de gírias e rimas por número (RF14)
- [ ] Script para gerar áudios com TTS de IA e empacotá-los
- [ ] Implementação de voz com áudios pré-gerados
- [ ] Painel “Como jogar” com exemplo visual (RF15)
- [ ] Narração didática do tutorial
- [ ] Silenciar e repetir último número (RF16)

### M5: Configuração, TV e release v1.0.0

- [ ] Tela de configuração da partida com persistência, incluindo cartelas por pessoa e por página (RF17, RF25)
- [ ] Modo opcional de troca de cartelas entre rodadas, com tela de “Momento da troca” (RF26)
- [ ] Modo TV: tela cheia, fonte maior, cursor oculto
- [ ] PWA com funcionamento offline (RNF02)
- [ ] Auditoria de acessibilidade e navegação por teclado (RNF04)
- [ ] Teste e2e do fluxo: configurar, sortear, conferir
- [ ] Teste em TV real: HDMI, transmissão de aba e navegador da TV
- [ ] README final com GIF, CHANGELOG e tag v1.0.0

### M6: Backend e salas (v2)

- [ ] Decidir a arquitetura de tempo real (ADR-005)
- [ ] Modelar dados: partida, jogador, cartela, sorteio, bingo
- [ ] Criar partida com código e QR code (RF18)
- [ ] Entrar na partida e receber cartela com ID único (RF19, RN04)
- [ ] Sincronizar sorteios do host para os jogadores em tempo real
- [ ] Reconexão do jogador (RF24)
- [ ] Docker e ambiente de desenvolvimento reproduzível

### M7: Cartela no celular (v2)

- [ ] Tela da cartela com marcação por toque (RF20)
- [ ] Padrão da rodada sincronizado com destaque opcional (RF21)
- [ ] Botão BINGO (RF22)
- [ ] Layout responsivo para várias cartelas (abas ou deslize), testado em celulares reais (RNF05, RF20)

### M8: Vencedores e release v2.0.0

- [ ] Validação do bingo no servidor (RF23, RN07)
- [ ] Aviso ao host com nome e ID, com aceitar ou rejeitar (RF22, RN11)
- [ ] Histórico de vencedores da partida
- [ ] Limite de jogadores e validação de entradas (RNF08)
- [ ] Testes de integração do fluxo completo
- [ ] Deploy do backend, README atualizado e tag v2.0.0

## 11. Questões em aberto

- Qual serviço de TTS usar para gerar os áudios e qual voz combina com o tom de apresentador?
- O que fazer se ninguém completar o padrão: continuar até acabar os números ou acumular o prêmio para a próxima rodada?
- Empate: dividir o prêmio ou desempatar com um sorteio?
- Os níveis da proposta (seção 6) estão bem distribuídos?
- Supabase ou FastAPI na versão 2?
- Onde hospedar o backend e quais planos gratuitos atendem o volume de uma partida em família?
- A troca de cartelas entre rodadas (RF26) entra na v1 ou fica para depois da v1.0.0?

## 12. Riscos

- **Escopo da v2:** tempo real e QR code aumentam muito a complexidade. Mitigação: entregar e publicar a v1 antes.
- **Voz na TV:** o navegador da smart TV pode não ter síntese de voz. Mitigação: áudios pré-gerados e uso por HDMI ou transmissão de aba.
- **Internet no dia do jogo:** a v1 precisa funcionar offline. Mitigação: PWA.
- **IDs repetidos no celular:** sem controle central, dois jogadores podem receber a mesma cartela. Mitigação: o servidor atribui os IDs (RN04).
- **Animação na TV:** o navegador de uma smart TV pode engasgar com animações. Mitigação: CSS e SVG leves, opção de desligar e respeito a “reduzir movimento” (RNF11).
