# PRIME DASH — Bot de torneios para Discord

## Recursos desta primeira versão
- `/criar nome vagas formato`: cria um torneio. O administrador escolhe livremente o número de vagas (de 2 a 256).
- Botão **Inscrever-se** no painel do torneio.
- `/inscrever`, `/vagas`, `/lista`, `/iniciar` e `/finalizar campeao`.
- Dados persistidos em `data.json`.

## Requisitos
- Node.js 18.17 ou superior.
- Uma aplicação/bot criado no Discord Developer Portal.
- Permissões no servidor: View Channels, Send Messages, Embed Links e Read Message History. O bot não precisa de Administrator.

## Configuração
1. Faça upload dos arquivos deste projeto para um repositório privado no GitHub.
2. Em um ambiente que execute Node.js, instale dependências com `npm install`.
3. Copie `.env.example` para `.env` e preencha:
   - `DISCORD_TOKEN`: token NOVO do bot (nunca compartilhe).
   - `CLIENT_ID`: Application ID da aplicação no Developer Portal.
   - `GUILD_ID`: ID do servidor Discord.
4. Registre os comandos: `npm run deploy`.
5. Inicie o bot: `npm start`.

## Segurança
- Nunca coloque o token diretamente no código ou em repositório GitHub.
- Configure `DISCORD_TOKEN`, `CLIENT_ID` e `GUILD_ID` como variáveis/Secrets no serviço de hospedagem.
- Se um token for exposto, redefina-o imediatamente no Developer Portal.

## Observações
Esta é uma primeira versão funcional para inscrições e gerenciamento básico. Ela ainda não gera automaticamente chaves/eliminações nem valida resultados de partidas.
