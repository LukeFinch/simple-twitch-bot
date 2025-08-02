# Twitch Bot

A modern Twitch chat bot built with Node.js using Twitch's EventSub WebSockets and Helix API. This bot responds to various commands in Twitch chat.

## Features

- **!hello** - Greets the user
- **!dice** - Rolls a dice (1-6)
- **!time** - Shows current time
- **!echo <message>** - Echoes back the message
- **!commands** - Lists all available commands
- **heyguys** - Responds with "VoHiYo" (classic Twitch example)

## Prerequisites

- Node.js 20 or later
- A Twitch account for your bot
- A Twitch application with Client ID
- OAuth token with required scopes

## Required OAuth Scopes

Your OAuth token must have these scopes:
- `user:bot`
- `user:read:chat`
- `user:write:chat`

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create your Twitch Application:**
   - Go to [Twitch Developer Console](https://dev.twitch.tv/console)
   - Create a new application
   - Note your Client ID

3. **Get OAuth Token:**
   - Use the [Twitch OAuth Token Generator](https://twitchtokengenerator.com/)
   - Select the required scopes: `user:bot`, `user:read:chat`, `user:write:chat`
   - Generate and copy your access token

4. **Get User IDs:**
   - Use [Twitch Username to User ID Converter](https://www.streamweasels.com/tools/convert-twitch-username-to-user-id/)
   - Get the User ID for your bot account
   - Get the User ID for the channel you want the bot to monitor

5. **Configure environment:**
   - Copy `.env.example` to `.env`
   - Fill in your credentials

## Example .env file

```
BOT_USER_ID=123456789
OAUTH_TOKEN=your_oauth_token_here
CLIENT_ID=your_client_id_here
CHAT_CHANNEL_USER_ID=987654321
```

## Running the Bot

```bash
npm start
```

## Adding New Commands

To add new commands, modify the `commands` object in `bot.js`:

```javascript
const commands = {
  '!hello': (username) => `Hello @${username}! Welcome to the stream! 👋`,
  '!newcommand': (username) => `@${username} This is a new command!`,
  // Add more commands here
};
```

## How It Works

1. **WebSocket Connection**: Connects to Twitch's EventSub WebSocket service
2. **Event Subscription**: Subscribes to `channel.chat.message` events
3. **Message Processing**: Listens for chat messages and processes commands
4. **API Response**: Sends responses using Twitch's Helix Chat API

## Notes

- The bot uses EventSub WebSockets, which is the modern recommended approach
- Make sure your bot account has proper permissions in the target channel
- The bot will automatically reconnect if the WebSocket connection drops
- All commands are case-insensitive
- Check the console for connection status and message logs

## Troubleshooting

- **401 Unauthorized**: Check your OAuth token and scopes
- **403 Forbidden**: Ensure your bot has permission to send messages in the channel
- **Failed to subscribe**: Verify your User IDs are correct
- **Token validation failed**: Generate a new OAuth token
