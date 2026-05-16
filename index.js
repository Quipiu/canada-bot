const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  EmbedBuilder
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

// ================= CONFIG =================

const CANAL_SETAGEM = '1477020365359288555';

// CARGOS QUE O MEMBRO RECEBE
const CARGOS_MEMBRO = [
  '1481422668073799761',
  '1477032186837336217'
];

// CARGO QUE SERÁ REMOVIDO
const CARGO_REMOVER = '1478471641431408641';

// CARGOS STAFF
const CARGOS_STAFF = [
  '1477031906213364037',
  '1477031931710542085',
  '1477031948244353197',
  '1477031966766272633',
  '1478481663766827059',
  '1481422668073799761'
];

// ================= BOT ONLINE =================

client.once('clientReady', async () => {

  console.log(`✅ Online como ${client.user.tag}`);

  const canal = await client.channels.fetch(CANAL_SETAGEM);

  const embed = new EmbedBuilder()
    .setTitle('📋 Registro de Membros - Canadá')
    .setDescription(`
Deseja se registrar como novo membro do Canadá?

📌 Informações necessárias:
• Nome e Sobrenome
• Passaporte
• Número do RP
• Quem indicou

⚠️ Atenção:
Preencha todos os campos corretamente.
Após o envio, sua solicitação será analisada por um responsável.

Sistema de Registro • Canadá
`)
    .setColor('Blue');

  const botao = new ButtonBuilder()
    .setCustomId('setagem')
    .setLabel('📋 Iniciar Registro')
    .setStyle(ButtonStyle.Primary);

  const row = new ActionRowBuilder()
    .addComponents(botao);

  await canal.send({
    embeds: [embed],
    components: [row]
  });

});

// ================= INTERAÇÕES =================

client.on('interactionCreate', async (interaction) => {

  try {

    // ================= ABRIR FORMULÁRIO =================

    if (
      interaction.isButton() &&
      interaction.customId === 'setagem'
    ) {

      const modal = new ModalBuilder()
        .setCustomId('form_setagem')
        .setTitle('Registro Canadá');

      const nome = new TextInputBuilder()
        .setCustomId('nome')
        .setLabel('Nome e Sobrenome')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const passaporte = new TextInputBuilder()
        .setCustomId('passaporte')
        .setLabel('Passaporte')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const rp = new TextInputBuilder()
        .setCustomId('rp')
        .setLabel('Número do RP')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      const indicacao = new TextInputBuilder()
        .setCustomId('indicacao')
        .setLabel('Quem indicou')
        .setStyle(TextInputStyle.Short)
        .setRequired(true);

      modal.addComponents(
        new ActionRowBuilder().addComponents(nome),
        new ActionRowBuilder().addComponents(passaporte),
        new ActionRowBuilder().addComponents(rp),
        new ActionRowBuilder().addComponents(indicacao)
      );

      return await interaction.showModal(modal);

    }

    // ================= ENVIAR FORMULÁRIO =================

    if (
      interaction.isModalSubmit() &&
      interaction.customId === 'form_setagem'
    ) {

      const nome =
        interaction.fields.getTextInputValue('nome');

      const passaporte =
        interaction.fields.getTextInputValue('passaporte');

      const rp =
        interaction.fields.getTextInputValue('rp');

      const indicacao =
        interaction.fields.getTextInputValue('indicacao');

      const embed = new EmbedBuilder()
        .setTitle('📋 Novo Registro')
        .addFields(
          {
            name: '👤 Nome',
            value: nome
          },
          {
            name: '🆔 Passaporte',
            value: passaporte
          },
          {
            name: '📱 Número RP',
            value: rp
          },
          {
            name: '🤝 Quem indicou',
            value: indicacao
          },
          {
            name: '👤 Discord',
            value: `<@${interaction.user.id}>`
          }
        )
        .setFooter({
          text: `ID do usuário: ${interaction.user.id}`
        })
        .setColor('Yellow');

      const aprovar = new ButtonBuilder()
        .setCustomId(`aprovar_${interaction.user.id}`)
        .setLabel('✅ Aprovar')
        .setStyle(ButtonStyle.Success);

      const reprovar = new ButtonBuilder()
        .setCustomId(`reprovar_${interaction.user.id}`)
        .setLabel('❌ Reprovar')
        .setStyle(ButtonStyle.Danger);

      const row = new ActionRowBuilder()
        .addComponents(aprovar, reprovar);

      const canal =
        interaction.guild.channels.cache.get(
          CANAL_SETAGEM
        );

      await canal.send({
        embeds: [embed],
        components: [row]
      });

      return interaction.reply({
        content: '✅ Registro enviado com sucesso!',
        ephemeral: true
      });

    }

    // ================= APROVAR =================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('aprovar_')
    ) {

      const userId =
        interaction.customId.split('_')[1];

      if (interaction.user.id === userId) {

        return interaction.reply({
          content:
            '❌ Você não pode aprovar seu próprio registro.',
          ephemeral: true
        });

      }

      const temPermissao =
        CARGOS_STAFF.some(cargo =>
          interaction.member.roles.cache.has(cargo)
        );

      if (!temPermissao) {

        return interaction.reply({
          content: '❌ Você não possui permissão.',
          ephemeral: true
        });

      }

      const membro =
        await interaction.guild.members.fetch(userId);

      // ADICIONAR CARGOS
      for (const cargo of CARGOS_MEMBRO) {

        await membro.roles.add(cargo);

      }

      // REMOVER CARGO
      try {

        await membro.roles.remove(CARGO_REMOVER);

      } catch {}

      // PEGAR NOME DO FORMULÁRIO
      let nomeNovo = membro.user.username;

      try {

        const embedOriginal =
          interaction.message.embeds[0];

        const campoNome =
          embedOriginal.fields.find(
            campo => campo.name.includes('Nome')
          );

        if (campoNome) {

          nomeNovo = campoNome.value;

          await membro.setNickname(nomeNovo);

        }

      } catch {}

      // MENSAGEM PRIVADA
      try {

        await membro.send(
          `✅ Seu registro no Canadá foi aprovado!`
        );

      } catch {}

      // EDITAR A MENSAGEM E MANTER DADOS
      const embedAprovado = EmbedBuilder
        .from(interaction.message.embeds[0])
        .setColor('Green')
        .addFields({
          name: '✅ Status',
          value: `Aprovado por ${interaction.user.username}`
        });

      await interaction.update({

        embeds: [embedAprovado],
        components: []

      });

    }

    // ================= REPROVAR =================

    if (
      interaction.isButton() &&
      interaction.customId.startsWith('reprovar_')
    ) {

      const userId =
        interaction.customId.split('_')[1];

      if (interaction.user.id === userId) {

        return interaction.reply({
          content:
            '❌ Você não pode reprovar seu próprio registro.',
          ephemeral: true
        });

      }

      const temPermissao =
        CARGOS_STAFF.some(cargo =>
          interaction.member.roles.cache.has(cargo)
        );

      if (!temPermissao) {

        return interaction.reply({
          content: '❌ Você não possui permissão.',
          ephemeral: true
        });

      }

      const embedReprovado = EmbedBuilder
        .from(interaction.message.embeds[0])
        .setColor('Red')
        .addFields({
          name: '❌ Status',
          value: `Reprovado por ${interaction.user.username}`
        });

      await interaction.update({

        embeds: [embedReprovado],
        components: []

      });

    }

  } catch (error) {

    console.log(error);

  }

});

// ================= TOKEN =================

client.login('MTUwNDg5NDU1NzIxOTk4MzU2MQ.GPz-Dy.2lkxMM4lzhP_w4TwJ0WkardOotbm97uQ14BHMQ');