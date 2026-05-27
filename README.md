# K3D Community Setup Bot - Railway verzió

Ez a bot `/setup` paranccsal full Discord community szerver configot csinál.

## Fontos

A tokenedet NE rakd fel GitHubra. Railwayen Variables alatt add meg.

## Railway Variables

```env
DISCORD_TOKEN=bot_token
GUILD_ID=szerver_id
OWNER_IDS=sajat_discord_user_id
SERVER_NAME=K3D Community
DELETE_OLD_CONFIGURED_ROLES=true
```

Ha több owner van:

```env
OWNER_IDS=111111111111111111,222222222222222222
```

## Local teszt

```bash
npm install
npm start
```

## Parancsok

```txt
/setup
/youtube cim: valami link: valami
/live tema: valami link: valami
/gameupdate szoveg: valami
```

## Discord Developer Portal

Kapcsold be:
- Server Members Intent
- Message Content Intent

Bot invite permission:
- Administrator

A bot rangja legyen feljebb, mint a rangok, amiket létrehoz/töröl.
