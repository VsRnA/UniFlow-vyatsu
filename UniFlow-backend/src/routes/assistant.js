import chat from '#controllers/assistant/chat.js';

export default [{
  verb: 'post',
  path: '/assistant/v1/chat',
  handler: chat,
  authedOnly: true,
}];
