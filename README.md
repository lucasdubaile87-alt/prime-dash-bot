# PRIME DASH — LS TORNEIOS

Bot Discord em português para torneios com inscrições por botão, vagas configuráveis, lista de inscritos e chave eliminatória simples.

## Comandos
- `/criar nome vagas` — cria torneio e publica botão de inscrição.
- `/vagas` — mostra vagas preenchidas e restantes.
- `/lista` — mostra inscritos.
- `/iniciar` — sorteia os confrontos da primeira rodada.
- `/resultado partida vencedor` — registra o vencedor. Quando todos os resultados da rodada forem registrados, o bot cria a próxima rodada automaticamente.
- `/finalizar` — encerra o torneio.

## Requisitos
- Node.js 18.18 ou superior.
- Aplicação/bot criado no Discord Developer Portal.
- Permissões do bot no servidor: View Channels, Send Messages, Embed Links, Read Message History, Use Application Commands.

## Configuração
1. Instale Node.js.
2. Extraia os arquivos.
3. Faça uma cópia de `.env.example` com o nome `.env`.
4. Preencha `DISCORD_TOKEN`, `CLIENT_ID` e `GUILD_ID` no `.env`. **Nunca envie o token para ninguém nem publique no GitHub.**
5. No terminal, dentro da pasta, execute `npm install`.
6. Execute `npm run deploy` para registrar os comandos no servidor.
7. Execute `npm start` para ligar o bot.

## Observações
- O bot salva os torneios em `data.json`.
- A chave é eliminatória simples; jogadores em número ímpar podem avançar automaticamente.
- O processo precisa ficar hospedado e ligado para o bot permanecer online. O projeto não inclui hospedagem gratuita/24h.
- Não publique o arquivo `.env`. O `.gitignore` já impede isso.
