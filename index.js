require("dotenv").config();
const fs = require("node:fs");
const {
  Client, GatewayIntentBits, Events, EmbedBuilder, ActionRowBuilder,
  ButtonBuilder, ButtonStyle, PermissionFlagsBits
} = require("discord.js");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const DATA_FILE = "./data.json";
let data = { tournaments: {}, activeByGuild: {} };

try {
  if (fs.existsSync(DATA_FILE)) data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
} catch (e) {
  console.error("Não foi possível ler data.json. Um arquivo novo será criado.", e);
}
function save() { fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2)); }
function active(guildId) {
  const id = data.activeByGuild[guildId];
  return id ? data.tournaments[id] : null;
}
function admin(interaction) {
  return interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild);
}
function makeMatches(players) {
  const shuffled = [...players];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const matches = [];
  for (let i = 0; i < shuffled.length; i += 2) {
    matches.push({ a: shuffled[i], b: shuffled[i + 1] || null, winner: shuffled[i + 1] ? null : shuffled[i] });
  }
  return matches;
}
function nextRound(t) {
  const winners = t.matches.map(m => m.winner).filter(Boolean);
  if (winners.length === 1) {
    t.champion = winners[0];
    t.status = "finished";
    return "champion";
  }
  t.round += 1;
  t.matches = makeMatches(winners);
  return "next";
}
function tournamentEmbed(t) {
  return new EmbedBuilder()
    .setColor(0xE53935)
    .setTitle(`🏆 ${t.name}`)
    .setDescription(`**Status:** ${t.status === "open" ? "Inscrições abertas" : t.status === "running" ? "Em andamento" : "Finalizado"}\n**Vagas:** ${t.players.length}/${t.capacity}\n**Organizador:** <@${t.ownerId}>`)
    .setFooter({ text: "PRIME DASH • LS TORNEIOS" });
}
client.once(Events.ClientReady, c => console.log(`Online como ${c.user.tag}`));

client.on(Events.InteractionCreate, async interaction => {
  try {
    if (interaction.isButton() && interaction.customId.startsWith("join:")) {
      const id = interaction.customId.slice(5);
      const t = data.tournaments[id];
      if (!t || t.status !== "open") return interaction.reply({ content: "As inscrições deste torneio não estão abertas.", ephemeral: true });
      if (t.players.includes(interaction.user.id)) return interaction.reply({ content: "Você já está inscrito!", ephemeral: true });
      if (t.players.length >= t.capacity) return interaction.reply({ content: "As vagas já foram preenchidas.", ephemeral: true });
      t.players.push(interaction.user.id); save();
      return interaction.reply({ content: `Inscrição confirmada em **${t.name}**!`, ephemeral: true });
    }
    if (!interaction.isChatInputCommand()) return;
    const t = active(interaction.guildId);

    if (interaction.commandName === "criar") {
      if (!admin(interaction)) return interaction.reply({ content: "Você precisa da permissão Gerenciar Servidor para criar torneios.", ephemeral: true });
      if (t && t.status !== "finished") return interaction.reply({ content: "Já existe um torneio ativo. Finalize-o antes de criar outro.", ephemeral: true });
      const name = interaction.options.getString("nome");
      const capacity = interaction.options.getInteger("vagas");
      const id = `${interaction.guildId}-${Date.now()}`;
      const fresh = { id, guildId: interaction.guildId, name, capacity, ownerId: interaction.user.id, players: [], status: "open", round: 0, matches: [], champion: null };
      data.tournaments[id] = fresh; data.activeByGuild[interaction.guildId] = id; save();
      const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId(`join:${id}`).setLabel("INSCREVER-SE").setStyle(ButtonStyle.Success));
      return interaction.reply({ embeds: [tournamentEmbed(fresh)], components: [row] });
    }
    if (interaction.commandName === "vagas") {
      if (!t) return interaction.reply({ content: "Não há torneio ativo no momento.", ephemeral: true });
      return interaction.reply({ content: `🏟️ **${t.name}** — ${t.players.length}/${t.capacity} vagas preenchidas. Restam **${Math.max(0, t.capacity - t.players.length)}** vagas.` });
    }
    if (interaction.commandName === "lista") {
      if (!t) return interaction.reply({ content: "Não há torneio ativo no momento.", ephemeral: true });
      const names = t.players.length ? t.players.map((id, i) => `**${i + 1}.** <@${id}>`).join("\n") : "Ainda não há inscritos.";
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(0xE53935).setTitle(`📋 Inscritos — ${t.name}`).setDescription(names)] });
    }
    if (interaction.commandName === "iniciar") {
      if (!admin(interaction)) return interaction.reply({ content: "Você precisa da permissão Gerenciar Servidor.", ephemeral: true });
      if (!t || t.status !== "open") return interaction.reply({ content: "Não há torneio com inscrições abertas.", ephemeral: true });
      if (t.players.length < 2) return interaction.reply({ content: "São necessários pelo menos 2 inscritos.", ephemeral: true });
      t.status = "running"; t.round = 1; t.matches = makeMatches(t.players); save();
      const lines = t.matches.map((m, i) => `**Partida ${i + 1}:** <@${m.a}> ${m.b ? `× <@${m.b}>` : "— avançou automaticamente"}`).join("\n");
      return interaction.reply({ embeds: [new EmbedBuilder().setColor(0xE53935).setTitle(`⚔️ ${t.name} — Rodada 1`).setDescription(lines + "\n\nUse `/resultado` para registrar cada vencedor.")] });
    }
    if (interaction.commandName === "resultado") {
      if (!admin(interaction)) return interaction.reply({ content: "Você precisa da permissão Gerenciar Servidor.", ephemeral: true });
      if (!t || t.status !== "running") return interaction.reply({ content: "Não há torneio em andamento.", ephemeral: true });
      const n = interaction.options.getInteger("partida") - 1;
      const winner = interaction.options.getUser("vencedor");
      const match = t.matches[n];
      if (!match) return interaction.reply({ content: "Número de partida inválido nesta rodada.", ephemeral: true });
      if (![match.a, match.b].includes(winner.id)) return interaction.reply({ content: "O vencedor precisa ser um dos jogadores dessa partida.", ephemeral: true });
      if (match.winner) return interaction.reply({ content: "Essa partida já tem vencedor registrado.", ephemeral: true });
      match.winner = winner.id;
      if (t.matches.every(m => m.winner)) {
        const result = nextRound(t); save();
        if (result === "champion") return interaction.reply({ content: `🏆 **CAMPEÃO DA PRIME DASH: <@${t.champion}>!** Parabéns!` });
        const lines = t.matches.map((m, i) => `**Partida ${i + 1}:** <@${m.a}> ${m.b ? `× <@${m.b}>` : "— avançou automaticamente"}`).join("\n");
        return interaction.reply({ embeds: [new EmbedBuilder().setColor(0xE53935).setTitle(`⚔️ ${t.name} — Rodada ${t.round}`).setDescription(lines)] });
      }
      save();
      return interaction.reply({ content: `Resultado registrado: <@${winner.id}> venceu a partida ${n + 1}.` });
    }
    if (interaction.commandName === "finalizar") {
      if (!admin(interaction)) return interaction.reply({ content: "Você precisa da permissão Gerenciar Servidor.", ephemeral: true });
      if (!t) return interaction.reply({ content: "Não há torneio ativo.", ephemeral: true });
      t.status = "finished"; save();
      return interaction.reply({ content: `Torneio **${t.name}** encerrado. ${t.champion ? `Campeão: <@${t.champion}>` : "Nenhum campeão registrado."}` });
    }
  } catch (error) {
    console.error(error);
    if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: "Ocorreu um erro. Confira o console do bot.", ephemeral: true }).catch(() => {});
    }
  }
});
if (!process.env.DISCORD_TOKEN) {
  console.error("Configure DISCORD_TOKEN no arquivo .env");
  process.exit(1);
}
client.login(process.env.DISCORD_TOKEN);