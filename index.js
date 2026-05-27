const {
  Client,
  GatewayIntentBits,
  Partials,
  ChannelType,
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  SlashCommandBuilder,
  REST,
  Routes
} = require("discord.js");

const fs = require("fs");

let fileConfig = {};
if (fs.existsSync("./config.json")) {
  fileConfig = require("./config.json");
}

const config = {
  token: process.env.DISCORD_TOKEN || fileConfig.token,
  guildId: process.env.GUILD_ID || fileConfig.guildId,
  ownerIds: (process.env.OWNER_IDS ? process.env.OWNER_IDS.split(",").map(id => id.trim()) : fileConfig.ownerIds) || [],
  serverName: process.env.SERVER_NAME || fileConfig.serverName || "K3D Community",
  deleteOldConfiguredRoles: String(process.env.DELETE_OLD_CONFIGURED_ROLES || fileConfig.deleteOldConfiguredRoles || "true") === "true"
};

if (!config.token || config.token === "IDE_RAKD_A_BOT_TOKENED") {
  console.error("❌ Hiányzik a DISCORD_TOKEN környezeti változó vagy a config.json token.");
  process.exit(1);
}

if (!config.guildId || config.guildId === "IDE_RAKD_A_SZERVER_ID") {
  console.error("❌ Hiányzik a GUILD_ID környezeti változó vagy a config.json guildId.");
  process.exit(1);
}

if (!config.ownerIds.length || config.ownerIds.includes("IDE_RAKD_A_SAJAT_DISCORD_USER_IDDET")) {
  console.error("❌ Hiányzik az OWNER_IDS környezeti változó vagy a config.json ownerIds.");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.MessageContent
  ],
  partials: [
    Partials.Message,
    Partials.Channel,
    Partials.Reaction
  ]
});

const ROLE_CONFIG = [
  { name: "👑・Owner", color: "#ff0000", hoist: true, permissions: [] },
  { name: "🛠️・Admin", color: "#ff8c00", hoist: true, permissions: [PermissionFlagsBits.Administrator] },
  {
    name: "🛡️・Moderator",
    color: "#3498db",
    hoist: true,
    permissions: [
      PermissionFlagsBits.ManageMessages,
      PermissionFlagsBits.ModerateMembers,
      PermissionFlagsBits.KickMembers,
      PermissionFlagsBits.ViewAuditLog,
      PermissionFlagsBits.ManageNicknames
    ]
  },
  { name: "🧪・Helper", color: "#5dade2", hoist: true, permissions: [] },

  { name: "🎥・YouTuber", color: "#9b59b6", hoist: false, permissions: [] },
  { name: "🎨・Creator", color: "#ff66cc", hoist: false, permissions: [] },
  { name: "🧱・Developer", color: "#2ecc71", hoist: false, permissions: [] },
  { name: "💎・Booster", color: "#e91e63", hoist: false, permissions: [] },
  { name: "⭐・VIP", color: "#f1c40f", hoist: false, permissions: [] },
  { name: "🤝・Partner", color: "#1abc9c", hoist: false, permissions: [] },

  { name: "✅・Member", color: "#95a5a6", hoist: false, permissions: [] },
  { name: "🎮・Gamer", color: "#27ae60", hoist: false, permissions: [] },
  { name: "🧠・Brainrot Fan", color: "#7bed9f", hoist: false, permissions: [] },
  { name: "⚔️・Rivals Player", color: "#f9ca24", hoist: false, permissions: [] },
  { name: "🧱・Roblox Developer", color: "#00cec9", hoist: false, permissions: [] },
  { name: "🎬・Video Fan", color: "#a29bfe", hoist: false, permissions: [] },

  { name: "🎥・YouTube Ping", color: "#ff0000", hoist: false, permissions: [] },
  { name: "🔴・Live Ping", color: "#e74c3c", hoist: false, permissions: [] },
  { name: "🎬・Video Idea Ping", color: "#8e44ad", hoist: false, permissions: [] },
  { name: "🎮・Game Update Ping", color: "#2ecc71", hoist: false, permissions: [] },
  { name: "🧪・Tester Ping", color: "#00cec9", hoist: false, permissions: [] },
  { name: "🎁・Giveaway Ping", color: "#f1c40f", hoist: false, permissions: [] },
  { name: "📢・News Ping", color: "#3498db", hoist: false, permissions: [] },
  { name: "⚔️・Rivals Ping", color: "#f39c12", hoist: false, permissions: [] },
  { name: "🧠・Brainrot Ping", color: "#badc58", hoist: false, permissions: [] },

  { name: "🤖・Bot", color: "#ffffff", hoist: false, permissions: [] },
  { name: "🔇・Muted", color: "#2f3136", hoist: false, permissions: [] }
];

const REACTION_ROLES = {
  "🎥": "🎥・YouTube Ping",
  "🔴": "🔴・Live Ping",
  "🎬": "🎬・Video Idea Ping",
  "🎮": "🎮・Game Update Ping",
  "🧪": "🧪・Tester Ping",
  "🎁": "🎁・Giveaway Ping",
  "📢": "📢・News Ping",
  "⚔️": "⚔️・Rivals Ping",
  "🧠": "🧠・Brainrot Ping"
};

const CHANNELS = [
  {
    category: "╭─ 📊〢Szerver statisztikák",
    channels: [
      { name: "👥・tagok-000", type: ChannelType.GuildVoice, locked: true },
      { name: "🎯・cél-500", type: ChannelType.GuildVoice, locked: true },
      { name: "🚀・boostok-0", type: ChannelType.GuildVoice, locked: true },
      { name: "📺・youtube-kris3dlab", type: ChannelType.GuildVoice, locked: true },
      { name: "🎮・roblox-group", type: ChannelType.GuildVoice, locked: true }
    ]
  },
  {
    category: "╭─ 📁〢Fontos cuccok",
    channels: [
      { name: "📜・szabályzat", type: ChannelType.GuildText, readOnly: true },
      { name: "👋・üdvözlő", type: ChannelType.GuildText, readOnly: true },
      { name: "📢・hírek", type: ChannelType.GuildText, readOnly: true },
      { name: "🔔・értesítők", type: ChannelType.GuildText, readOnly: true },
      { name: "🧩・rangok", type: ChannelType.GuildText, readOnly: true },
      { name: "🎁・nyereményjáték", type: ChannelType.GuildText, readOnly: true },
      { name: "🛒・item-shop", type: ChannelType.GuildText, readOnly: true },
      { name: "🎟️・ticket", type: ChannelType.GuildText, readOnly: true },
      { name: "🔗・linkek", type: ChannelType.GuildText, readOnly: true }
    ]
  },
  {
    category: "╭─ 📝〢Közösség",
    channels: [
      { name: "💬・csevegő", type: ChannelType.GuildText },
      { name: "😂・meme", type: ChannelType.GuildText },
      { name: "📸・média", type: ChannelType.GuildText },
      { name: "🎨・fanart", type: ChannelType.GuildText },
      { name: "💡・videó-ötletek", type: ChannelType.GuildText },
      { name: "👀・megnézendő-videók", type: ChannelType.GuildText },
      { name: "🤖・bot-commandok", type: ChannelType.GuildText },
      { name: "👥・csapattárs-kereső", type: ChannelType.GuildText },
      { name: "🙏・vicces", type: ChannelType.GuildText },
      { name: "📊・szavazás", type: ChannelType.GuildText }
    ]
  },
  {
    category: "╭─ 🎮〢Roblox",
    channels: [
      { name: "🧱・roblox-studio", type: ChannelType.GuildText },
      { name: "🐛・hibajelentés", type: ChannelType.GuildText },
      { name: "💡・játék-ötletek", type: ChannelType.GuildText },
      { name: "📢・game-hírek", type: ChannelType.GuildText, readOnly: true },
      { name: "🧪・tesztelők", type: ChannelType.GuildText },
      { name: "🏠・steal-a-brainrot", type: ChannelType.GuildText },
      { name: "🧠・fuse-for-brainrots", type: ChannelType.GuildText },
      { name: "⚔️・rivals-clippek", type: ChannelType.GuildText },
      { name: "😎・skin-mutogató", type: ChannelType.GuildText }
    ]
  },
  {
    category: "╭─ 🎥〢YouTube",
    channels: [
      { name: "📺・új-videók", type: ChannelType.GuildText, readOnly: true },
      { name: "🔴・live", type: ChannelType.GuildText, readOnly: true },
      { name: "🎬・videó-vélemény", type: ChannelType.GuildText },
      { name: "🎨・thumbnail-feedback", type: ChannelType.GuildText },
      { name: "✂️・vágás", type: ChannelType.GuildText },
      { name: "📊・yt-szavazás", type: ChannelType.GuildText }
    ]
  },
  {
    category: "╭─ 🤝〢Partner",
    channels: [
      { name: "📢・partner-info", type: ChannelType.GuildText, readOnly: true },
      { name: "🤝・partnerek", type: ChannelType.GuildText, readOnly: true },
      { name: "📨・partner-kérés", type: ChannelType.GuildText }
    ]
  },
  {
    category: "╭─ 🔊〢Hangcsatornák",
    channels: [
      { name: "🔊・Beszélgető-1", type: ChannelType.GuildVoice, userLimit: 10 },
      { name: "🔊・Beszélgető-2", type: ChannelType.GuildVoice, userLimit: 10 },
      { name: "🎮・Gaming", type: ChannelType.GuildVoice, userLimit: 8 },
      { name: "⚔️・Rivals", type: ChannelType.GuildVoice, userLimit: 5 },
      { name: "🎬・Videó-vágás", type: ChannelType.GuildVoice, userLimit: 4 },
      { name: "🎵・Zene", type: ChannelType.GuildVoice, userLimit: 24 },
      { name: "😴・AFK", type: ChannelType.GuildVoice },
      { name: "💜・Kris-szoba", type: ChannelType.GuildVoice, privateStaff: true }
    ]
  },
  {
    category: "╭─ 🛡️〢Staff",
    staffOnly: true,
    channels: [
      { name: "🛡️・staff-chat", type: ChannelType.GuildText },
      { name: "📋・mod-log", type: ChannelType.GuildText },
      { name: "⚠️・reportok", type: ChannelType.GuildText },
      { name: "🎫・ticket-log", type: ChannelType.GuildText },
      { name: "📝・staff-notes", type: ChannelType.GuildText },
      { name: "🔨・büntetések", type: ChannelType.GuildText },
      { name: "🔧・config", type: ChannelType.GuildText }
    ]
  }
];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function normalizeName(name) {
  return name.toLowerCase().trim();
}

function isOwner(userId) {
  return Array.isArray(config.ownerIds) && config.ownerIds.includes(userId);
}

async function registerCommands() {
  const commands = [
    new SlashCommandBuilder()
      .setName("setup")
      .setDescription("Full K3D Community szerver config létrehozása")
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    new SlashCommandBuilder()
      .setName("youtube")
      .setDescription("Új YouTube videó bejelentése")
      .addStringOption(option =>
        option.setName("cim").setDescription("Videó címe").setRequired(true)
      )
      .addStringOption(option =>
        option.setName("link").setDescription("Videó link").setRequired(true)
      )
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    new SlashCommandBuilder()
      .setName("live")
      .setDescription("Live bejelentése")
      .addStringOption(option =>
        option.setName("tema").setDescription("Live témája").setRequired(true)
      )
      .addStringOption(option =>
        option.setName("link").setDescription("Live link").setRequired(true)
      )
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    new SlashCommandBuilder()
      .setName("gameupdate")
      .setDescription("Roblox game update bejelentése")
      .addStringOption(option =>
        option.setName("szoveg").setDescription("Update szöveg").setRequired(true)
      )
      .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  ].map(command => command.toJSON());

  const rest = new REST({ version: "10" }).setToken(config.token);

  await rest.put(
    Routes.applicationGuildCommands(client.user.id, config.guildId),
    { body: commands }
  );

  console.log("✅ Slash commandok regisztrálva.");
}

async function safeDeleteConfiguredRoles(guild) {
  if (!config.deleteOldConfiguredRoles) return;

  console.log("🧹 Régi config rangok törlése...");

  const roleNames = ROLE_CONFIG.map(role => role.name);

  for (const roleName of roleNames) {
    const role = guild.roles.cache.find(r => r.name === roleName);

    if (!role) continue;
    if (role.managed) continue;
    if (role.id === guild.id) continue;

    try {
      await role.delete("K3D setup: régi config rang törlése");
      console.log(`🗑️ Rang törölve: ${roleName}`);
      await sleep(500);
    } catch (error) {
      console.log(`⚠️ Nem tudtam törölni ezt a rangot: ${roleName}`);
      console.log(error.message);
    }
  }
}

async function createRoles(guild) {
  const createdRoles = {};

  await safeDeleteConfiguredRoles(guild);

  console.log("🎭 Rangok létrehozása...");

  for (const roleData of ROLE_CONFIG) {
    let role = guild.roles.cache.find(r => r.name === roleData.name);

    if (!role) {
      role = await guild.roles.create({
        name: roleData.name,
        color: roleData.color,
        hoist: roleData.hoist,
        permissions: roleData.permissions,
        mentionable: false,
        reason: "K3D Community setup"
      });

      console.log(`✅ Rang létrehozva: ${roleData.name}`);
      await sleep(500);
    } else {
      console.log(`⏭️ Rang már létezik, kihagyva: ${roleData.name}`);
    }

    createdRoles[roleData.name] = role;
  }

  return createdRoles;
}

function getBasePermissionOverwrites(guild, roles, options = {}) {
  const everyone = guild.roles.everyone;
  const memberRole = roles["✅・Member"];
  const mutedRole = roles["🔇・Muted"];
  const modRole = roles["🛡️・Moderator"];
  const adminRole = roles["🛠️・Admin"];
  const ownerRole = roles["👑・Owner"];

  let overwrites = [
    {
      id: everyone.id,
      deny: [
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.AddReactions,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.Speak
      ],
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory
      ]
    }
  ];

  if (memberRole) {
    overwrites.push({
      id: memberRole.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.AddReactions,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.EmbedLinks,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.Speak
      ],
      deny: [PermissionFlagsBits.MentionEveryone]
    });
  }

  if (mutedRole) {
    overwrites.push({
      id: mutedRole.id,
      deny: [
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.AddReactions,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.Speak
      ],
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory
      ]
    });
  }

  for (const role of [modRole, adminRole, ownerRole]) {
    if (!role) continue;

    overwrites.push({
      id: role.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ManageMessages,
        PermissionFlagsBits.Connect,
        PermissionFlagsBits.Speak,
        PermissionFlagsBits.MoveMembers
      ]
    });
  }

  if (options.readOnly && memberRole) {
    overwrites.push({
      id: memberRole.id,
      deny: [
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.AddReactions
      ],
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.ReadMessageHistory
      ]
    });
  }

  if (options.locked) {
    overwrites = [
      {
        id: everyone.id,
        allow: [PermissionFlagsBits.ViewChannel],
        deny: [
          PermissionFlagsBits.Connect,
          PermissionFlagsBits.Speak,
          PermissionFlagsBits.SendMessages
        ]
      }
    ];
  }

  if (options.staffOnly) {
    overwrites = [
      {
        id: everyone.id,
        deny: [PermissionFlagsBits.ViewChannel]
      }
    ];

    for (const roleName of ["👑・Owner", "🛠️・Admin", "🛡️・Moderator", "🧪・Helper"]) {
      const role = roles[roleName];
      if (!role) continue;

      overwrites.push({
        id: role.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.ReadMessageHistory,
          PermissionFlagsBits.SendMessages,
          PermissionFlagsBits.AddReactions,
          PermissionFlagsBits.AttachFiles,
          PermissionFlagsBits.EmbedLinks,
          PermissionFlagsBits.Connect,
          PermissionFlagsBits.Speak
        ]
      });
    }
  }

  if (options.privateStaff) {
    overwrites = [
      {
        id: everyone.id,
        deny: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.Connect
        ]
      }
    ];

    for (const roleName of ["👑・Owner", "🛠️・Admin", "🛡️・Moderator"]) {
      const role = roles[roleName];
      if (!role) continue;

      overwrites.push({
        id: role.id,
        allow: [
          PermissionFlagsBits.ViewChannel,
          PermissionFlagsBits.Connect,
          PermissionFlagsBits.Speak,
          PermissionFlagsBits.MoveMembers
        ]
      });
    }
  }

  return overwrites;
}

async function findOrCreateCategory(guild, categoryName, roles, staffOnly = false) {
  let category = guild.channels.cache.find(channel =>
    channel.type === ChannelType.GuildCategory &&
    normalizeName(channel.name) === normalizeName(categoryName)
  );

  if (category) {
    console.log(`⏭️ Kategória már létezik: ${categoryName}`);
    return category;
  }

  category = await guild.channels.create({
    name: categoryName,
    type: ChannelType.GuildCategory,
    permissionOverwrites: getBasePermissionOverwrites(guild, roles, { staffOnly })
  });

  console.log(`✅ Kategória létrehozva: ${categoryName}`);
  await sleep(700);

  return category;
}

async function findOrCreateChannel(guild, category, channelData, roles, categoryStaffOnly = false) {
  let channel = guild.channels.cache.find(ch =>
    normalizeName(ch.name) === normalizeName(channelData.name)
  );

  if (channel) {
    console.log(`⏭️ Csatorna már létezik, kihagyva: ${channelData.name}`);
    return channel;
  }

  const permissionOptions = {
    readOnly: channelData.readOnly,
    locked: channelData.locked,
    staffOnly: categoryStaffOnly,
    privateStaff: channelData.privateStaff
  };

  const channelOptions = {
    name: channelData.name,
    type: channelData.type,
    parent: category.id,
    permissionOverwrites: getBasePermissionOverwrites(guild, roles, permissionOptions)
  };

  if (channelData.type === ChannelType.GuildVoice && channelData.userLimit) {
    channelOptions.userLimit = channelData.userLimit;
  }

  channel = await guild.channels.create(channelOptions);

  console.log(`✅ Csatorna létrehozva: ${channelData.name}`);
  await sleep(700);

  return channel;
}

async function createChannels(guild, roles) {
  const createdChannels = {};

  console.log("📁 Csatornák létrehozása...");

  for (const categoryData of CHANNELS) {
    const category = await findOrCreateCategory(
      guild,
      categoryData.category,
      roles,
      categoryData.staffOnly || false
    );

    for (const channelData of categoryData.channels) {
      const channel = await findOrCreateChannel(
        guild,
        category,
        channelData,
        roles,
        categoryData.staffOnly || false
      );

      createdChannels[channelData.name] = channel;
    }
  }

  return createdChannels;
}

async function sendOrUpdateText(channel, embed, components = []) {
  if (!channel || channel.type !== ChannelType.GuildText) return null;

  try {
    const messages = await channel.messages.fetch({ limit: 20 });
    const botMessage = messages.find(msg => msg.author.id === client.user.id);

    if (botMessage) {
      await botMessage.edit({ embeds: [embed], components });
      return botMessage;
    }

    return await channel.send({ embeds: [embed], components });
  } catch (error) {
    console.log(`⚠️ Nem tudtam üzenetet küldeni ide: ${channel.name}`);
    console.log(error.message);
    return null;
  }
}

async function sendSetupMessages(guild, channels) {
  const rulesChannel = channels["📜・szabályzat"];
  const welcomeChannel = channels["👋・üdvözlő"];
  const newsChannel = channels["📢・hírek"];
  const notifyChannel = channels["🔔・értesítők"];
  const rolesChannel = channels["🧩・rangok"];
  const ticketChannel = channels["🎟️・ticket"];
  const linksChannel = channels["🔗・linkek"];
  const partnerInfoChannel = channels["📢・partner-info"];

  const rulesEmbed = new EmbedBuilder()
    .setColor("#2ecc71")
    .setTitle("📜 K3D Community Szabályzat")
    .setDescription([
      "Üdv a **K3D Community** szerveren!",
      "",
      "**1. Tisztelet**",
      "Ne sértegess, ne zaklass, ne legyél toxikus másokkal.",
      "",
      "**2. Nincs spam**",
      "Ne küldj sok üzenetet, emojit, képet vagy pinget egymás után.",
      "",
      "**3. Nincs reklám engedély nélkül**",
      "Discord szerver, YouTube, Roblox játék vagy bármilyen link reklámozása csak staff engedéllyel.",
      "",
      "**4. Nincs scam / fake link**",
      "Fake Robux, Roblox phishing, kamu giveaway és gyanús link azonnali ban.",
      "",
      "**5. Használd a megfelelő csatornákat**",
      "Mém a meme csatornába, videóötlet a videó-ötletekbe, bug a hibajelentésbe.",
      "",
      "**6. Ne koldulj**",
      "Ne kérj Robuxot, rangot, admint, shoutoutot vagy ingyen dolgokat.",
      "",
      "**7. Nincs NSFW / undorító tartalom**",
      "Ez egy community szerver, maradjon normális és biztonságos.",
      "",
      "**8. Staff döntés**",
      "A staff döntéseit tartsd tiszteletben. Probléma esetén nyiss ticketet.",
      "",
      "**9. Discord szabályok**",
      "A Discord Terms of Service itt is érvényes.",
      "",
      "Köszi, hogy betartod a szabályokat!"
    ].join("\n"));

  const welcomeEmbed = new EmbedBuilder()
    .setColor("#00ff88")
    .setTitle("👋 Üdvözlő")
    .setDescription([
      "Üdv a **K3D Community** szerveren!",
      "",
      "Itt találod:",
      "📜・szabályzat",
      "📢・hírek",
      "🔔・értesítők",
      "🧩・rangok",
      "🔗・linkek",
      "💬・csevegő",
      "",
      "Jó szórakozást a szerveren!"
    ].join("\n"));

  const newsEmbed = new EmbedBuilder()
    .setColor("#3498db")
    .setTitle("📢 K3D Hírek")
    .setDescription([
      "Ide kerülnek a fontos bejelentések:",
      "",
      "・új videók",
      "・új Roblox game updatek",
      "・live streamek",
      "・eventek",
      "・giveawayek",
      "・szerver frissítések"
    ].join("\n"));

  const notifyEmbed = new EmbedBuilder()
    .setColor("#9b59b6")
    .setTitle("🔔 Értesítő rangok")
    .setDescription([
      "Itt kiválaszthatod, miről szeretnél értesítést kapni.",
      "",
      "Reactelj az emoji-val:",
      "",
      "🎥 — **YouTube Ping**",
      "Új videóknál kapsz pinget.",
      "",
      "🔴 — **Live Ping**",
      "Live stream indulásakor kapsz pinget.",
      "",
      "🎬 — **Video Idea Ping**",
      "Videó ötletezés / szavazás.",
      "",
      "🎮 — **Game Update Ping**",
      "Roblox game updateknél kapsz pinget.",
      "",
      "🧪 — **Tester Ping**",
      "Tesztelésekhez.",
      "",
      "🎁 — **Giveaway Ping**",
      "Nyereményjátékokhoz.",
      "",
      "📢 — **News Ping**",
      "Fontos hírekhez.",
      "",
      "⚔️ — **Rivals Ping**",
      "Rivals clippekhez / videókhoz.",
      "",
      "🧠 — **Brainrot Ping**",
      "Brainrot / Roblox brainrot témákhoz."
    ].join("\n"));

  const rolesEmbed = new EmbedBuilder()
    .setColor("#f1c40f")
    .setTitle("🧩 Rangok")
    .setDescription([
      "**Staff rangok**",
      "👑・Owner",
      "🛠️・Admin",
      "🛡️・Moderator",
      "🧪・Helper",
      "",
      "**Különleges rangok**",
      "🎥・YouTuber",
      "🎨・Creator",
      "🧱・Developer",
      "💎・Booster",
      "⭐・VIP",
      "🤝・Partner",
      "",
      "**Community rangok**",
      "✅・Member",
      "🎮・Gamer",
      "🧠・Brainrot Fan",
      "⚔️・Rivals Player",
      "🧱・Roblox Developer",
      "🎬・Video Fan",
      "",
      "**Ping rangok**",
      "🎥・YouTube Ping",
      "🔴・Live Ping",
      "🎬・Video Idea Ping",
      "🎮・Game Update Ping",
      "🧪・Tester Ping",
      "🎁・Giveaway Ping",
      "📢・News Ping",
      "⚔️・Rivals Ping",
      "🧠・Brainrot Ping"
    ].join("\n"));

  const ticketEmbed = new EmbedBuilder()
    .setColor("#e67e22")
    .setTitle("🎟️ Ticket rendszer")
    .setDescription([
      "Segítség kell?",
      "",
      "Nyiss ticketet az alábbi gombbal.",
      "",
      "Ticketet nyithatsz:",
      "・bug report",
      "・partner kérés",
      "・member jelentés",
      "・privát segítség",
      "・egyéb probléma",
      "",
      "Ne nyiss ticketet viccből vagy spam miatt."
    ].join("\n"));

  const ticketButton = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("open_ticket")
      .setLabel("Ticket nyitása")
      .setEmoji("🎟️")
      .setStyle(ButtonStyle.Primary)
  );

  const linksEmbed = new EmbedBuilder()
    .setColor("#00ff88")
    .setTitle("🔗 K3D Linkek")
    .setDescription([
      "**YouTube:**",
      "https://www.youtube.com/channel/UCNsvUK4vvGbnF2kj30J1sXw",
      "",
      "**Roblox Group:**",
      "https://www.roblox.com/communities/583934029/Kris3DLab-Studios#!/about",
      "",
      "**Roblox Profile:**",
      "https://www.roblox.com/users/8796138681/profile"
    ].join("\n"));

  const partnerInfoEmbed = new EmbedBuilder()
    .setColor("#1abc9c")
    .setTitle("🤝 Partner információ")
    .setDescription([
      "Szeretnél partnerkedni a **K3D Community** szerverrel?",
      "",
      "**Feltételek:**",
      "・Aktív szerver",
      "・Normális community",
      "・Nincs scam / NSFW / toxic tartalom",
      "・Ki kell raknod a mi partner szövegünket",
      "・Mi is kirakjuk a tiédet",
      "",
      "**Jelentkezés:**",
      "Nyiss ticketet vagy írj a partner-kérés csatornába.",
      "",
      "Küldd el:",
      "・szerver invite",
      "・partner szöveg",
      "・tagok száma",
      "・miről szól a szerver"
    ].join("\n"));

  await sendOrUpdateText(rulesChannel, rulesEmbed);
  await sendOrUpdateText(welcomeChannel, welcomeEmbed);
  await sendOrUpdateText(newsChannel, newsEmbed);

  const notifyMessage = await sendOrUpdateText(notifyChannel, notifyEmbed);

  if (notifyMessage) {
    for (const emoji of Object.keys(REACTION_ROLES)) {
      try {
        await notifyMessage.react(emoji);
        await sleep(400);
      } catch {
        console.log(`⚠️ Nem tudtam reactelni: ${emoji}`);
      }
    }
  }

  await sendOrUpdateText(rolesChannel, rolesEmbed);
  await sendOrUpdateText(ticketChannel, ticketEmbed, [ticketButton]);
  await sendOrUpdateText(linksChannel, linksEmbed);
  await sendOrUpdateText(partnerInfoChannel, partnerInfoEmbed);
}

async function runSetup(guild) {
  console.log("🚀 Setup indul...");
  const roles = await createRoles(guild);
  const channels = await createChannels(guild, roles);
  await sendSetupMessages(guild, channels);
  console.log("✅ Setup kész!");
}

async function createTicket(interaction) {
  const guild = interaction.guild;
  const member = interaction.member;

  const safeName = member.user.username.toLowerCase().replace(/[^a-z0-9]/g, "");
  const existingTicket = guild.channels.cache.find(channel => channel.name === `ticket-${safeName}`);

  if (existingTicket) {
    await interaction.reply({
      content: `Már van nyitott ticketed: ${existingTicket}`,
      ephemeral: true
    });
    return;
  }

  let ticketCategory = guild.channels.cache.find(channel =>
    channel.type === ChannelType.GuildCategory &&
    normalizeName(channel.name) === normalizeName("╭─ 🎫〢Ticketek")
  );

  if (!ticketCategory) {
    ticketCategory = await guild.channels.create({
      name: "╭─ 🎫〢Ticketek",
      type: ChannelType.GuildCategory
    });
  }

  const modRole = guild.roles.cache.find(role => role.name === "🛡️・Moderator");
  const adminRole = guild.roles.cache.find(role => role.name === "🛠️・Admin");
  const ownerRole = guild.roles.cache.find(role => role.name === "👑・Owner");

  const permissionOverwrites = [
    {
      id: guild.roles.everyone.id,
      deny: [PermissionFlagsBits.ViewChannel]
    },
    {
      id: member.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.EmbedLinks
      ]
    }
  ];

  for (const role of [modRole, adminRole, ownerRole]) {
    if (!role) continue;

    permissionOverwrites.push({
      id: role.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.ManageMessages
      ]
    });
  }

  const ticketChannel = await guild.channels.create({
    name: `ticket-${safeName}`,
    type: ChannelType.GuildText,
    parent: ticketCategory.id,
    permissionOverwrites
  });

  const ticketEmbed = new EmbedBuilder()
    .setColor("#e67e22")
    .setTitle("🎟️ Ticket megnyitva")
    .setDescription([
      `${member}, írd le a problémádat.`,
      "",
      "A staff hamarosan válaszol.",
      "",
      "Ha kész, nyomd meg a **Ticket bezárása** gombot."
    ].join("\n"));

  const closeButton = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("close_ticket")
      .setLabel("Ticket bezárása")
      .setEmoji("🔒")
      .setStyle(ButtonStyle.Danger)
  );

  await ticketChannel.send({
    content: `${member}`,
    embeds: [ticketEmbed],
    components: [closeButton]
  });

  await interaction.reply({
    content: `Ticket létrehozva: ${ticketChannel}`,
    ephemeral: true
  });
}

async function closeTicket(interaction) {
  if (!interaction.channel.name.startsWith("ticket-")) {
    await interaction.reply({
      content: "Ez nem ticket csatorna.",
      ephemeral: true
    });
    return;
  }

  await interaction.reply({
    content: "🔒 Ticket bezárása 5 másodperc múlva...",
    ephemeral: false
  });

  setTimeout(async () => {
    try {
      await interaction.channel.delete("Ticket bezárva");
    } catch (error) {
      console.log("Nem sikerült törölni a ticketet:");
      console.log(error.message);
    }
  }, 5000);
}

client.once("ready", async () => {
  console.log("=========================================");
  console.log(`✅ Bejelentkezve: ${client.user.tag}`);
  console.log("=========================================");

  try {
    await registerCommands();
  } catch (error) {
    console.log("❌ Slash command regisztráció hiba:");
    console.log(error);
  }
});

client.on("interactionCreate", async interaction => {
  try {
    if (interaction.isButton()) {
      if (interaction.customId === "open_ticket") {
        await createTicket(interaction);
        return;
      }

      if (interaction.customId === "close_ticket") {
        await closeTicket(interaction);
        return;
      }
    }

    if (!interaction.isChatInputCommand()) return;

    if (!isOwner(interaction.user.id)) {
      await interaction.reply({
        content: "❌ Ezt csak a bot owner használhatja.",
        ephemeral: true
      });
      return;
    }

    if (interaction.commandName === "setup") {
      await interaction.reply({
        content: "🚀 Full K3D Community setup indul... Ez eltarthat pár percig.",
        ephemeral: true
      });

      await runSetup(interaction.guild);

      await interaction.followUp({
        content: "✅ Kész! A szerver config elkészült.",
        ephemeral: true
      });
    }

    if (interaction.commandName === "youtube") {
      const title = interaction.options.getString("cim");
      const link = interaction.options.getString("link");

      const channel = interaction.guild.channels.cache.find(ch => ch.name === "📺・új-videók");
      const role = interaction.guild.roles.cache.find(r => r.name === "🎥・YouTube Ping");

      if (!channel) {
        await interaction.reply({
          content: "❌ Nem találom a 📺・új-videók csatornát.",
          ephemeral: true
        });
        return;
      }

      const embed = new EmbedBuilder()
        .setColor("#ff0000")
        .setTitle("📺 Új videó!")
        .setDescription([
          "Megjelent egy új videó a csatornán!",
          "",
          `🎬 **Cím:** ${title}`,
          `🔗 **Link:** ${link}`,
          "",
          "Jó szórakozást!"
        ].join("\n"));

      await channel.send({
        content: role ? `${role}` : "",
        embeds: [embed]
      });

      await interaction.reply({
        content: "✅ YouTube bejelentés elküldve.",
        ephemeral: true
      });
    }

    if (interaction.commandName === "live") {
      const topic = interaction.options.getString("tema");
      const link = interaction.options.getString("link");

      const channel = interaction.guild.channels.cache.find(ch => ch.name === "🔴・live");
      const role = interaction.guild.roles.cache.find(r => r.name === "🔴・Live Ping");

      if (!channel) {
        await interaction.reply({
          content: "❌ Nem találom a 🔴・live csatornát.",
          ephemeral: true
        });
        return;
      }

      const embed = new EmbedBuilder()
        .setColor("#e74c3c")
        .setTitle("🔴 LIVE INDUL!")
        .setDescription([
          "Live indul a csatornán!",
          "",
          `🎮 **Téma:** ${topic}`,
          `🔗 **Link:** ${link}`,
          "",
          "Gyertek be!"
        ].join("\n"));

      await channel.send({
        content: role ? `${role}` : "",
        embeds: [embed]
      });

      await interaction.reply({
        content: "✅ Live bejelentés elküldve.",
        ephemeral: true
      });
    }

    if (interaction.commandName === "gameupdate") {
      const text = interaction.options.getString("szoveg");

      const channel = interaction.guild.channels.cache.find(ch => ch.name === "📢・game-hírek");
      const role = interaction.guild.roles.cache.find(r => r.name === "🎮・Game Update Ping");

      if (!channel) {
        await interaction.reply({
          content: "❌ Nem találom a 📢・game-hírek csatornát.",
          ephemeral: true
        });
        return;
      }

      const embed = new EmbedBuilder()
        .setColor("#2ecc71")
        .setTitle("🎮 Game Update!")
        .setDescription(text);

      await channel.send({
        content: role ? `${role}` : "",
        embeds: [embed]
      });

      await interaction.reply({
        content: "✅ Game update bejelentés elküldve.",
        ephemeral: true
      });
    }
  } catch (error) {
    console.log("❌ Interaction hiba:");
    console.log(error);

    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: "❌ Hiba történt.",
        ephemeral: true
      });
    }
  }
});

client.on("messageReactionAdd", async (reaction, user) => {
  try {
    if (user.bot) return;

    if (reaction.partial) await reaction.fetch();
    if (reaction.message.partial) await reaction.message.fetch();

    const channel = reaction.message.channel;
    if (!channel || channel.name !== "🔔・értesítők") return;

    const roleName = REACTION_ROLES[reaction.emoji.name];
    if (!roleName) return;

    const guild = reaction.message.guild;
    const member = await guild.members.fetch(user.id);
    const role = guild.roles.cache.find(r => r.name === roleName);

    if (!role) return;

    await member.roles.add(role);
    console.log(`✅ Reaction role hozzáadva: ${roleName} -> ${user.tag}`);
  } catch (error) {
    console.log("❌ Reaction add hiba:");
    console.log(error.message);
  }
});

client.on("messageReactionRemove", async (reaction, user) => {
  try {
    if (user.bot) return;

    if (reaction.partial) await reaction.fetch();
    if (reaction.message.partial) await reaction.message.fetch();

    const channel = reaction.message.channel;
    if (!channel || channel.name !== "🔔・értesítők") return;

    const roleName = REACTION_ROLES[reaction.emoji.name];
    if (!roleName) return;

    const guild = reaction.message.guild;
    const member = await guild.members.fetch(user.id);
    const role = guild.roles.cache.find(r => r.name === roleName);

    if (!role) return;

    await member.roles.remove(role);
    console.log(`✅ Reaction role levéve: ${roleName} -> ${user.tag}`);
  } catch (error) {
    console.log("❌ Reaction remove hiba:");
    console.log(error.message);
  }
});

client.on("guildMemberAdd", async member => {
  try {
    const welcomeChannel = member.guild.channels.cache.find(ch => ch.name === "👋・üdvözlő");
    const memberRole = member.guild.roles.cache.find(role => role.name === "✅・Member");

    if (memberRole) await member.roles.add(memberRole);
    if (!welcomeChannel) return;

    const embed = new EmbedBuilder()
      .setColor("#00ff88")
      .setTitle("👋 Új tag érkezett!")
      .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
      .setDescription([
        `Üdv ${member}!`,
        "",
        `Te vagy a szerver **${member.guild.memberCount}.** tagja.`,
        "",
        "Nézd meg:",
        "📜・szabályzat",
        "🔔・értesítők",
        "🧩・rangok",
        "💬・csevegő",
        "",
        "Jó szórakozást!"
      ].join("\n"))
      .setFooter({ text: "K3D Community" });

    await welcomeChannel.send({
      content: `${member}`,
      embeds: [embed]
    });
  } catch (error) {
    console.log("❌ Welcome hiba:");
    console.log(error.message);
  }
});

client.login(config.token);
