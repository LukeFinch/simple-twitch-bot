import WebSocket from 'ws';
import { config } from 'dotenv';

// Load environment variables
config();

const BOT_USER_ID = process.env.BOT_USER_ID;
const OAUTH_TOKEN = process.env.OAUTH_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const CHAT_CHANNEL_USER_ID = process.env.CHAT_CHANNEL_USER_ID;

const EVENTSUB_WEBSOCKET_URL = 'wss://eventsub.wss.twitch.tv/ws';

// Rate limiting configuration
const MESSAGE_DELAY = 1000; // 1 second delay between messages
let messageQueue = [];
let isProcessingQueue = false;

var websocketSessionID;

// Bot commands configuration
const commands = {
  '!hello': (username) => `Hello @${username}! Welcome to the stream! 👋`,
  '!dice': (username) => {
    const roll = Math.floor(Math.random() * 6) + 1;
    return `@${username} rolled a ${roll}! 🎲`;
  },
  '!time': (username) => {
    const currentTime = new Date().toLocaleTimeString();
    return `@${username} The current time is ${currentTime} ⏰`;
  },
  '!commands': () => 'Available commands: !hello, !dice, !time, !echo <message>, !temp <celsius>, !commands',
  'heyguys': () => 'VoHiYo' // Default example from Twitch docs
};

// Start executing the bot
(async () => {
  // Validate environment variables
  if (!BOT_USER_ID || !OAUTH_TOKEN || !CLIENT_ID || !CHAT_CHANNEL_USER_ID) {
    console.error('Missing required environment variables. Please check your .env file.');
    console.error('Required: BOT_USER_ID, OAUTH_TOKEN, CLIENT_ID, CHAT_CHANNEL_USER_ID');
    process.exit(1);
  }

  // Verify that the authentication is valid
  await getAuth();

  // Start WebSocket client and register handlers
  const websocketClient = startWebSocketClient();
})();

async function getAuth() {
  // https://dev.twitch.tv/docs/authentication/validate-tokens/#how-to-validate-a-token
  let response = await fetch('https://id.twitch.tv/oauth2/validate', {
    method: 'GET',
    headers: {
      'Authorization': 'OAuth ' + OAUTH_TOKEN
    }
  });

  if (response.status != 200) {
    let data = await response.json();
    console.error("Token is not valid. /oauth2/validate returned status code " + response.status);
    console.error(data);
    process.exit(1);
  }

  console.log("Validated token.");
}

function startWebSocketClient() {
  let websocketClient = new WebSocket(EVENTSUB_WEBSOCKET_URL);

  websocketClient.on('error', console.error);

  websocketClient.on('open', () => {
    console.log('WebSocket connection opened to ' + EVENTSUB_WEBSOCKET_URL);
  });

  websocketClient.on('message', (data) => {
    handleWebSocketMessage(JSON.parse(data.toString()));
  });

  return websocketClient;
}

function handleWebSocketMessage(data) {
  switch (data.metadata.message_type) {
    case 'session_welcome':
      websocketSessionID = data.payload.session.id;
      console.log('WebSocket session established:', websocketSessionID);
      registerEventSubListeners();
      break;
    case 'notification':
      switch (data.metadata.subscription_type) {
        case 'channel.chat.message':
          handleChatMessage(data.payload.event);
          break;
      }
      break;
  }
}

function handleChatMessage(event) {
  const username = event.chatter_user_login;
  const message = event.message.text.trim().toLowerCase();
  const originalMessage = event.message.text.trim();
  
  // Log the message
  console.log(`MSG #${event.broadcaster_user_login} <${username}> ${originalMessage}`);

  // Check for commands
  if (commands[message]) {
    const response = commands[message](username);
    sendChatMessage(response);
  } else if (originalMessage.toLowerCase().startsWith('!echo ')) {
    const echoMessage = originalMessage.slice(6).trim();
    if (echoMessage.length > 0) {
      sendChatMessage(`@${username}: ${echoMessage}`);
    }
  } else if (originalMessage.toLowerCase().startsWith('!whatsthattemperatureinfreedomunits ')) {
    const celsius = parseFloat(originalMessage.slice("!whatsthattemperatureinfreedomunits ".length).trim());
    if (!isNaN(celsius)) {
      const fahrenheit = celsiusToFahrenheit(celsius);
      sendChatMessage(`@${username} ${celsius}°C = ${fahrenheit}°F 🌡️ The F is for freedom 🦅`);
    } else {
      sendChatMessage(`@${username} Please provide a valid number. Usage: !temp <celsius>`);
    }
  }  else if (originalMessage.toLowerCase() === '!howmanytimeshasjessdied') {
    // Placeholder for future implementation
    sendChatMessage(`@${username} It's best not to ask that question.`);
  } else if (originalMessage.toLowerCase() === '!arson') {
    sendChatMessage(`Stop arson about @${username}`);
  } else if (originalMessage.toLowerCase() === '!howmanytimesdidjessaskwhatweatetoday') {
    sendChatMessage(`@${username} I don't know, but it was probably too many times.`);
  }
  else {
    // Handle other messages or ignore
    console.log(`No command found for message: ${originalMessage}`);
  }
}

// Queue a message to be sent with rate limiting
function sendChatMessage(chatMessage) {
  messageQueue.push(chatMessage);
  processMessageQueue();
}

// Process the message queue with delays
async function processMessageQueue() {
  if (isProcessingQueue || messageQueue.length === 0) {
    return;
  }

  isProcessingQueue = true;

  while (messageQueue.length > 0) {
    const message = messageQueue.shift();
    await sendChatMessageImmediate(message);
    
    // Wait before sending the next message
    if (messageQueue.length > 0) {
      await new Promise(resolve => setTimeout(resolve, MESSAGE_DELAY));
    }
  }

  isProcessingQueue = false;
}

// Send a message immediately (used by the queue processor)
async function sendChatMessageImmediate(chatMessage) {
  let response = await fetch('https://api.twitch.tv/helix/chat/messages', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + OAUTH_TOKEN,
      'Client-Id': CLIENT_ID,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      broadcaster_id: CHAT_CHANNEL_USER_ID,
      sender_id: BOT_USER_ID,
      message: chatMessage
    })
  });

  if (response.status != 200) {
    let data = await response.json();
    console.error("Failed to send chat message");
    console.error(data);
  } else {
    console.log("Sent chat message: " + chatMessage);
  }
}

async function registerEventSubListeners() {
  let response = await fetch('https://api.twitch.tv/helix/eventsub/subscriptions', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer ' + OAUTH_TOKEN,
      'Client-Id': CLIENT_ID,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      type: 'channel.chat.message',
      version: '1',
      condition: {
        broadcaster_user_id: CHAT_CHANNEL_USER_ID,
        user_id: BOT_USER_ID
      },
      transport: {
        method: 'websocket',
        session_id: websocketSessionID
      }
    })
  });

  if (response.status != 202) {
    let data = await response.json();
    console.error("Failed to subscribe to channel.chat.message. API call returned status code " + response.status);
    console.error(data);
    process.exit(1);
  } else {
    const data = await response.json();
    console.log(`Subscribed to channel.chat.message [${data.data[0].id}]`);
    console.log('Bot is now listening for chat messages...');
  }
}

// Helper function to convert Celsius to Fahrenheit
function celsiusToFahrenheit(celsius) {
  const fahrenheit = (celsius * 9/5) + 32;
  return Math.round(fahrenheit * 10) / 10; // Round to 1 decimal place
}
