require('dotenv').config();
const { REST, Routes, SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('criar')
    .setDescription('Cria um torneio PRIME DASH')
    .addStringOption(o => o.setName('nome').setDescription('Nome do torneio').setRequired(true))
    .addIntegerOption(o => o.setName('vagas').setDescription('Quantidade de vagas').setRequired(true).setMinValue(2).setMaxValue(256))
    .addStringOption(o => o.setName('formato').setDescription('Formato das partidas').setRequired(false)
      .addChoices({name:'MD1',value:'MD1'},{name:'MD3',value:'MD3'},{name:'MD5',value:'MD5'}))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName('inscrever').setDescription('Inscreve você no torneio ativo'),
  new SlashCommandBuilder().setName('vagas').setDescription('Mostra vagas do torneio ativo'),
  new SlashCommandBuilder().setName('lista').setDescription('Mostra os inscritos do torneio ativo'),
  new SlashCommandBuilder().setName('iniciar').setDescription('Fecha inscrições e inicia o torneio')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  new SlashCommandBuilder().setName('finalizar').setDescription('Finaliza o torneio ativo')
    .addUserOption(o => o.setName('campeao').setDescription('Jogador campeão').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
].map(c => c.toJSON());

async function main() {
  if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID || !process.env.GUILD_ID) {
    throw new Error('Preencha DISCORD_TOKEN, CLIENT_ID e GUILD_ID no arquivo .env');
  }
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commands });
  console.log('Comandos PRIME DASH registrados no servidor!');
}
main().catch(console.error);
