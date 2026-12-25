# Bingo em família

Painel local para conduzir partidas de 75 bolas com cartelas de papel.

![Sorteios no painel do Bingo](docs/bingo.gif)

## Executar

Use Node 22.18 ou superior da linha 22 e npm.

```sh
npm ci
npm run dev
```

Para jogar sem rede, execute `npm run build` e `npm run preview` ou sirva a pasta dist por HTTPS. Abra a página conectado, aguarde o cache inicial e recarregue sem conexão para verificar o dispositivo antes da partida. O service worker só é gerado no build. Limpar dados do site remove o cache, a rodada, o histórico, os nomes e as preferências.

## Conduzir uma partida

1. Configure níveis e quantidade de cartelas por pessoa. Em **Cartelas**, informe o primeiro ID e quantos jogadores há. Cada lote admite até 400 cartelas. Para continuar, selecione a mesma série e comece pelo último ID impresso mais um. A série e o ID de 1 a 999999 identificam a cartela.
2. Cadastre nomes se desejar. Imprima em A4 retrato, sem cabeçalhos e rodapés. Distribua quantidades iguais e revise os nomes após trocas.
3. Escolha ou sorteie o padrão antes da primeira bola. Para mudar antes da primeira vitória, clique em **Escolher padrão** e confirme. As bolas já sorteadas continuam valendo. O desenho mostra uma das formas válidas. O centro já está marcado.
4. Use **S** para sortear ou pular a animação, **R** para repetir e **D** para desfazer. A voz toca duas vezes por padrão. Use Tab e Enter nos controles e Esc nos diálogos. Em modo TV, use F11 se o navegador bloquear a tela cheia.
5. Confira o ID impresso e confirme a vitória. A conferência aceita qualquer ID válido, inclusive de um lote impresso em outro dispositivo. Após a primeira confirmação, o desfazer fica bloqueado. Outros vencedores podem ser registrados. A decisão de desempate cabe ao grupo.
6. Nova rodada devolve as bolas ao globo. Se a troca estiver ativa, há 50 segundos após o aviso de voz e o anfitrião decide quando continuar.

## Distribuição das cartelas

Ao abrir **Cartelas** ou clicar em **Sortear nova série**, o Bingo sorteia uma série de nove dígitos. A quantidade, o formato e o botão de impressão preservam os números da prévia. Para reimprimir, selecione a série original e o mesmo ID.

Na conferência, verifique a série e o ID do papel. Use **Digitar outra série** se o código não estiver na lista local. Para impressões anteriores, escolha **Série E** ou **Sem série (antiga)** conforme o papel. Nomes e vitórias ficam separados por série.

Em lotes consecutivos da mesma série iniciados no ID 1, a diferença de frequência entre números da mesma coluna é de no máximo uma ocorrência. Para outros IDs iniciais, o limite é de duas. Cada bloco alinhado de 15 cartelas (1–15, 16–30 etc.) usa cada número de B, I, G e O cinco vezes e cada número de N quatro vezes por causa da estrela. Embaralhe os papéis antes da distribuição, pois cartelas consecutivas compartilham menos números. A regra não interfere no sorteio das bolas.

## Verificar

- `npm run test:run` testa o domínio.
- `npm run lint` e `npm run format:check` verificam a qualidade.
- `npm run e2e` compila e roda Playwright com Chrome local. No CI usa Chromium. Inclui recarga offline, áudio, acessibilidade do painel inicial com axe e paginação A4.

## Narração

Ao ouvir “Bingo!”, clique em **Deu bingo!** para pausar e ouvir o aviso de conferência (áudio 87). Digite o ID completo e pressione Enter. Uma cartela vencedora recebe aplausos. Use **Confirmar vencedor** para registrar o resultado e **Conferir outra cartela** para verificar um empate. O botão **Conferir cartela** abre a mesma consulta sem o anúncio inicial.

O arquivo public/audio/applause.mp3 é um trecho de cinco segundos de [Applause.ogg](https://commons.wikimedia.org/wiki/File:Applause.ogg), edição de Sven Manguard, convertido para MP3 com entrada e saída graduais. O trecho mantém a licença [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).

Em **Preparar rodada**, escolha um padrão ou use **Sortear padrão**. A apresentação destaca as casas do exemplo e anuncia o objetivo. Os áudios 78 a 86 seguem a ordem do catálogo de padrões. Clique em **Sortear primeira bola** ou pressione **S** quando todos estiverem prontos. **Esc** fecha a apresentação sem sortear.

Com o som ligado, a primeira ação de preparar a rodada abre a seleção e reproduz o convite. A vinheta acompanha o giro. O tique-taque começa depois da explicação da troca e para ao sair ou ao zerar o tempo. Efeitos de Kenney (CC0), adaptados de [Music Jingles](https://kenney.nl/assets/music-jingles) (jingles_pizzi_7) e [Interface Sounds](https://kenney.nl/assets/interface-sounds) (click_001 e click_002).

Os MP3 em public/audio acompanham a aplicação. O arquivo src/lines.json contém o tutorial no índice 0, as chamadas de 1 a 75 a troca no índice 76 e o convite para escolher o padrão no índice 77. Para regenerar, instale em um ambiente Python isolado `piper-tts==1.9.2` e `imageio-ffmpeg==0.8.2`. Baixe o [modelo Faber pt_BR medium e seu JSON](https://huggingface.co/rhasspy/piper-voices/tree/main/pt/pt_BR/faber/medium) na mesma pasta e execute `python scripts/voice.py caminho/pt_BR-faber-medium.onnx`. Faça novo build após alterações.

Consulte as [decisões de arquitetura](docs/adr) e o [histórico de mudanças](CHANGELOG.md).
