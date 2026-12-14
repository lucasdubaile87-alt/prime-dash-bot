require('dotenv').config();
const fs = require('node:fs');
const {
  Client, GatewayIntentBits, Events, EmbedBuilder, ActionRowBuilder,
  ButtonBuilder, ButtonStyle
} = require('discord.js');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const DB_FILE = './data.json';

function loadDB() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); }
  catch { return { guilds: {} }; }
}
function saveDB(db) { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }
function getTournament(guildId) {
  const db = loadDB();
  return db.guilds[guildId]?.active || null;
}
function setTournament(guildId, tournament) {
  const db = loadDB();
  db.guilds[guildId] ||= {};
  db.guilds[guildId].active = tournament;
  saveDB(db);
}
function isAdmin(interaction) {
  return interaction.memberPermissions?.has('ManageGuild');
}
function panel(t) {
  const embed = new EmbedBuilder()
    .setColor(0x8B5CF6)
    .setTitle(`🏆 ${t.name}`)
    .setDescription(`**PRIME DASH — TORNEIO**\nFormato: **${t.format}**\nStatus: **${t.status}**\n\nInscritos: **${t.players.length}/${t.capacity}**`)
    .setFooter({ text: 'PRIME DASH • Boa sorte a todos!' });
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('prime_inscrever').setLabel('Inscrever-se').setStyle(ButtonStyle.Success).setEmoji('📝'),
    new ButtonBuilder().setCustomId('prime_vagas').setLabel('Ver vagas').setStyle(ButtonStyle.Secondary).setEmoji('🎟️')
  );
  return { embeds: [embed], components: [row] };
}

client.once(Events.ClientReady, c => console.log(`PRIME DASH online como ${c.user.tag}`));

client.on(Events.InteractionCreate, async interaction => {
  try {
    if (interaction.isChatInputCommand()) {
      const guildId = interaction.guildId;
      if (!guildId) return interaction.reply({ content: 'Use os comandos dentro do servidor.', ephemeral: true });

      if (interaction.commandName === 'criar') {
        if (!isAdmin(interaction)) return interaction.reply({ content: 'Somente administradores podem criar torneios.', ephemeral: true });
        const current = getTournament(guildId);
        if (current && current.status !== 'Finalizado') {
          return interaction.reply({ content: 'Já existe um torneio ativo. Finalize-o antes de criar outro.', ephemeral: true });
        }
        const t = {
          name: interaction.options.getString('nome'),
          capacity: interaction.options.getInteger('vagas'),
          format: interaction.options.getString('formato') || 'MD1',
          status: 'Inscrições abertas',
          players: [],
          createdAt: new Date().toISOString()
        };
        setTournament(guildId, t);
        return interaction.reply({ ...panel(t) });
      }

      const t = getTournament(guildId);
      if (interaction.commandName !== 'criar' && !t) {
        return interaction.reply({ content: 'Não existe torneio ativo no momento.', ephemeral: true });
      }
      if (interaction.commandName === 'inscrever') {
        if (t.status !== 'Inscrições abertas') return interaction.reply({ content: 'As inscrições estão fechadas.', ephemeral: true });
        if (t.players.some(p => p.id === interaction.user.id)) return interaction.reply({ content: 'Você já está inscrito!', ephemeral: true });
        if (t.players.length >= t.capacity) return interaction.reply({ content: 'As vagas já foram preenchidas.', ephemeral: true });
        t.players.push({ id: interaction.user.id, name: interaction.user.username });
        setTournament(guildId, t);
        return interaction.reply({ content: `✅ <@${interaction.user.id}> entrou no torneio **${t.name}**! (${t.players.length}/${t.capacity})` });
      }
      if (interaction.commandName === 'vagas') {
        return interaction.reply({ content: `🎟️ **${t.name}** — ${t.capacity - t.players.length} vaga(s) disponível(is) de ${t.capacity}.` });
      }
      if (interaction.commandName === 'lista') {
        const names = t.players.length ? t.players.map((p,i) => `**${i+1}.** <@${p.id}>`).join('\n') : 'Ninguém inscrito ainda.';
        return interaction.reply({ content: `📋 **Inscritos — ${t.name}**\n${names}`, allowedMentions: { parse: [] } });
      }
      if (interaction.commandName === 'iniciar') {
        if (!isAdmin(interaction)) return interaction.reply({ content: 'Somente administradores podem iniciar.', ephemeral: true });
        if (t.status !== 'Inscrições abertas') return interaction.reply({ content: 'Este torneio não está com inscrições abertas.', ephemeral: true });
        if (t.players.length < 2) return interaction.reply({ content: 'São necessários pelo menos 2 inscritos.', ephemeral: true });
        t.status = 'Em andamento';
        setTournament(guildId, t);
        return interaction.reply({ content: `⚔️ O torneio **${t.name}** começou! Boa sorte aos ${t.players.length} participantes!` });
      }
      if (interaction.commandName === 'finalizar') {
        if (!isAdmin(interaction)) return interaction.reply({ content: 'Somente administradores podem finalizar.', ephemeral: true });
        const champ = interaction.options.getUser('campeao');
        t.status = 'Finalizado';
        t.champion = { id: champ.id, name: champ.username };
        setTournament(guildId, t);
        return interaction.reply({ content: `🏆 **${t.name}** finalizado!\n🥇 Campeão: <@${champ.id}>! Parabéns!` });
      }
    }

    if (interaction.isButton()) {
      const t = getTournament(interaction.guildId);
      if (!t) return interaction.reply({ content: 'Não há torneio ativo.', ephemeral: true });
      if (interaction.customId === 'prime_vagas') {
        return interaction.reply({ content: `🎟️ Restam **${t.capacity - t.players.length}** vaga(s) em **${t.name}**.`, ephemeral: true });
      }
      if (interaction.customId === 'prime_inscrever') {
        if (t.status !== 'Inscrições abertas') return interaction.reply({ content: 'As inscrições estão fechadas.', ephemeral: true });
        if (t.players.some(p => p.id === interaction.user.id)) return interaction.reply({ content: 'Você já está inscrito!', ephemeral: true });
        if (t.players.length >= t.capacity) return interaction.reply({ content: 'As vagas acabaram!', ephemeral: true });
        t.players.push({ id: interaction.user.id, name: interaction.user.username });
        setTournament(interaction.guildId, t);
        return interaction.reply({ content: `✅ Você está inscrito em **${t.name}**! (${t.players.length}/${t.capacity})`, ephemeral: true });
      }
    }
  } catch (err) {
    console.error(err);
    if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: 'Ocorreu um erro. Tente novamente ou avise um administrador.', ephemeral: true });
    }
  }
});

if (!process.env.DISCORD_TOKEN) throw new Error('Configure DISCORD_TOKEN no .env');
client.login(process.env.DISCORD_TOKEN);
