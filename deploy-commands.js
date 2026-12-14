require("dotenv").config();
const { REST, Routes, SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

const commands = [
  new SlashCommandBuilder()
    .setName("criar")
    .setDescription("Cria um torneio da PRIME DASH")
    .addStringOption(o => o.setName("nome").setDescription("Nome do torneio").setRequired(true))
    .addIntegerOption(o => o.setName("vagas").setDescription("Quantidade de jogadores (2 a 256)").setMinValue(2).setMaxValue(256).setRequired(true)),
  new SlashCommandBuilder().setName("vagas").setDescription("Mostra as vagas do torneio ativo"),
  new SlashCommandBuilder().setName("lista").setDescription("Mostra os inscritos no torneio ativo"),
  new SlashCommandBuilder().setName("iniciar").setDescription("Inicia o torneio ativo"),
  new SlashCommandBuilder()
    .setName("resultado")
    .setDescription("Registra o vencedor de uma partida e avança a chave")
    .addIntegerOption(o => o.setName("partida").setDescription("Número da partida").setMinValue(1).setRequired(true))
    .addUserOption(o => o.setName("vencedor").setDescription("Jogador vencedor").setRequired(true)),
  new SlashCommandBuilder().setName("finalizar").setDescription("Encerra o torneio ativo")
].map(c => c.toJSON());

(async () => {
  if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID || !process.env.GUILD_ID) {
    console.error("Preencha DISCORD_TOKEN, CLIENT_ID e GUILD_ID no arquivo .env");
    process.exit(1);
  }
  const rest = new REST({ version: "10" }).setToken(process.env.DISCORD_TOKEN);
  await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commands });
  console.log("Comandos registrados no servidor!");
})();