# Twitch Bot

A modern Twitch chat bot built with Node.js using Twitch's EventSub WebSockets and Helix API. Features rate limiting, custom commands, and easy extensibility.

## Features

### Built-in Commands
- **!hello** - Greets the user with a welcome message
- **!dice** - Rolls a dice (1-6)
- **!time** - Shows current time
- **!echo <message>** - Echoes back the message
- **!commands** - Lists all available commands
- **!whatsthattemperatureinfreedomunits <celsius>** - Converts Celsius to Fahrenheit with freedom flair
- **!howmanytimeshasjessdied** - A mysterious question best left unanswered
- **!arson** - Stop arson about!
- **!howmanytimesdidjessaskwhatweatetoday** - Probably too many times
- **heyguys** - Responds with "VoHiYo" (classic Twitch example)

### Technical Features
- **Rate Limiting**: 1-second delay between messages to respect Twitch limits
- **Message Queuing**: Handles rapid commands without hitting rate limits
- **Modern API**: Uses EventSub WebSockets (current Twitch standard)
- **Error Handling**: Comprehensive error handling and logging
- **Easy Extension**: Simple command structure for adding new features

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

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Twitch Application
- Go to [Twitch Developer Console](https://dev.twitch.tv/console)
- Create a new application
- Note your Client ID

### 3. Generate OAuth Token
- Use the [Twitch OAuth Token Generator](https://twitchtokengenerator.com/)
- Select the required scopes: `user:bot`, `user:read:chat`, `user:write:chat`
- Generate and copy your access token

### 4. Get User IDs
- Use [Twitch Username to User ID Converter](https://www.streamweasels.com/tools/convert-twitch-username-to-user-id/)
- Get the User ID for your bot account
- Get the User ID for the channel you want the bot to monitor

### 5. Configure Environment
- Copy `.env.example` to `.env`
- Fill in your credentials:

```env
BOT_USER_ID=your_bot_user_id_here
OAUTH_TOKEN=your_oauth_token_here
CLIENT_ID=your_client_id_here
CHAT_CHANNEL_USER_ID=target_channel_user_id_here
```

## Running the Bot

```bash
npm start
```

## Project Structure

```
twitch-bot/
├── bot.js              # Main bot application
├── package.json        # Node.js dependencies and scripts
├── .env.example        # Environment variables template
├── .env               # Your actual environment variables (ignored by git)
├── .gitignore         # Git ignore rules
└── README.md          # This file
```

## Adding New Commands

### Simple Commands
Add to the `commands` object in `bot.js`:

```javascript
const commands = {
  '!hello': (username) => `Hello @${username}! Welcome to the stream! 👋`,
  '!newcommand': (username) => `@${username} This is a new command!`,
  // Add more commands here
};
```

### Complex Commands
Add to the `handleChatMessage` function for commands that need parameters:

```javascript
else if (originalMessage.toLowerCase().startsWith('!mycommand ')) {
  const parameter = originalMessage.slice(11).trim();
  if (parameter) {
    sendChatMessage(`@${username} You said: ${parameter}`);
  }
}
```

## Rate Limiting

The bot includes built-in rate limiting:
- **MESSAGE_DELAY**: 1000ms (1 second) between messages
- **Queue System**: Messages are queued and sent sequentially
- **Non-blocking**: Bot continues processing while messages send

## How It Works

1. **WebSocket Connection**: Connects to Twitch's EventSub WebSocket service
2. **Event Subscription**: Subscribes to `channel.chat.message` events
3. **Message Processing**: Listens for chat messages and processes commands
4. **Rate-Limited Response**: Sends responses using queued system via Twitch's Helix Chat API

## Troubleshooting

### Common Issues

**401 Unauthorized**
- Check your OAuth token and scopes
- Regenerate token if needed

**403 Forbidden** 
- Ensure your bot has permission to send messages in the channel
- Verify OAuth token has all required scopes

**Failed to subscribe**
- Verify your User IDs are correct and numeric
- Check that both bot and channel users exist

**Token validation failed**
- Generate a new OAuth token
- Ensure token hasn't expired

### Debug Information

The bot logs all activities:
- Connection status
- Message processing
- Command execution
- Error details

Check the console output for detailed information about any issues.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - feel free to use and modify as needed.
