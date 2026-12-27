import dashboard from '#controllers/portal/dashboard.js';
import profile from '#controllers/user/profile.js';
import { openNoticeStream } from '#infrastructure/noticeStream.js';
import * as account from '#controllers/portal/srv/account.js';
import { signOut, listChannels, setChannel } from '#controllers/portal/srv/channels.js';
import { ValidationError } from '#errors';
import portal from '#controllers/portal/index.js';
import * as results from '#controllers/portal/srv/results.js';
import * as quizzes from '#controllers/portal/srv/quizzes.js';
import * as threads from '#controllers/portal/srv/threads.js';

export default [
  {
    verb: 'get',
    path: '/portal/v1/profile',
    authedOnly: true,
    noStore: true,
    handler: profile,
  },
  {
    verb: 'get',
    path: '/portal/v1/dashboard/student',
    authedOnly: true,
    noStore: true,
    handler: dashboard(false),
  },
  {
    verb: 'get',
    path: '/portal/v1/dashboard/teacher',
    authedOnly: true,
    noStore: true,
    handler: dashboard(true),
  },
  {
    verb: 'get',
    path: '/portal/v1/account',
    authedOnly: true,
    noStore: true,
    handler: ({ context, query }) => account.read(context, query.groupId),
  },
  {
    verb: 'put',
    path: '/portal/v1/account/preferences',
    authedOnly: true,
    noStore: true,
    handler: ({ context, headers, payload }) => {
      if (headers['content-type']?.split(';')[0] !== 'application/json') throw new ValidationError('Требуется JSON');
      return account.setPreference(context, payload);
    },
  },
  {
    verb: 'delete',
    path: '/portal/v1/account/channels/:provider',
    authedOnly: true,
    noStore: true,
    handler: ({ context, params }) => account.disconnect(context, params.provider),
  },
  {
    verb: 'delete',
    path: '/portal/v1/account/session',
    authedOnly: true,
    noStore: true,
    handler: ({ context }) => account.logout(context.authSession),
  },
  {
    verb: 'delete',
    path: '/portal/v1/channels/current',
    authedOnly: true,
    noStore: true,
    handler: ({ context }) => signOut({
      userId: context.user.id,
      identityId: context.identityId,
    }),
  },
  {
    verb: 'get',
    path: '/portal/v1/channels',
    authedOnly: true,
    noStore: true,
    handler: ({ context }) => listChannels({
      userId: context.user.id,
    }),
  },
  {
    verb: 'put',
    path: '/portal/v1/channels',
    authedOnly: true,
    noStore: true,
    handler: ({ context, payload, headers }) => {
      if (headers['content-type']?.split(';')[0] !== 'application/json') {
        throw new ValidationError('Требуется JSON');
      }
      return setChannel({
        userId: context.user.id,
      }, payload);
    },
  },
  {
    verb: 'get',
    path: '/portal/v1/groups/:groupId/results',
    authedOnly: true,
    noStore: true,
    handler: portal(results.listResults, false),
  },
  {
    verb: 'post',
    path: '/portal/v1/groups/:groupId/results',
    authedOnly: true,
    noStore: true,
    handler: portal(results.publishResult, true),
  },
  {
    verb: 'get',
    path: '/portal/v1/groups/:groupId/notices',
    authedOnly: true,
    noStore: true,
    handler: portal(results.listNotices, false),
  },
  {
    verb: 'get',
    path: '/portal/v1/groups/:groupId/notices/stream',
    authedOnly: true,
    noStore: true,
    handler: portal(({ groupId, userId }) => ({
      groupId,
      userId,
    }), false),
    streamResponse: openNoticeStream,
  },
  {
    verb: 'post',
    path: '/portal/v1/groups/:groupId/notices/read',
    authedOnly: true,
    noStore: true,
    handler: portal(results.readNotice, true),
  },
  {
    verb: 'get',
    path: '/portal/v1/groups/:groupId/quizzes',
    authedOnly: true,
    noStore: true,
    handler: portal(quizzes.listQuizzes, false),
  },
  {
    verb: 'post',
    path: '/portal/v1/groups/:groupId/quizzes',
    authedOnly: true,
    noStore: true,
    handler: portal(quizzes.publishQuiz, true),
  },
  {
    verb: 'post',
    path: '/portal/v1/groups/:groupId/quizzes/start',
    authedOnly: true,
    noStore: true,
    handler: portal(quizzes.startQuiz, true),
  },
  {
    verb: 'post',
    path: '/portal/v1/groups/:groupId/quizzes/answer',
    authedOnly: true,
    noStore: true,
    handler: portal(quizzes.saveAnswer, true),
  },
  {
    verb: 'post',
    path: '/portal/v1/groups/:groupId/quizzes/finish',
    authedOnly: true,
    noStore: true,
    handler: portal(quizzes.finishQuiz, true),
  },
  {
    verb: 'get',
    path: '/portal/v1/groups/:groupId/faq',
    authedOnly: true,
    noStore: true,
    handler: portal(threads.directory, false),
  },
  {
    verb: 'get',
    path: '/portal/v1/groups/:groupId/grade-confirmations',
    authedOnly: true,
    noStore: true,
    handler: portal(threads.listConfirmations, false),
  },
  {
    verb: 'post',
    path: '/portal/v1/groups/:groupId/grade-confirmations',
    authedOnly: true,
    noStore: true,
    handler: portal(threads.confirmGrade, true),
  },
  {
    verb: 'get',
    path: '/portal/v1/groups/:groupId/messages/:messageId/attachments/:fileIndex',
    authedOnly: true,
    noStore: true,
    handler: portal(threads.download, false),
  },
  {
    verb: 'get',
    path: '/portal/v1/groups/:groupId/threads',
    authedOnly: true,
    noStore: true,
    handler: portal(threads.listThreads, false),
  },
  {
    verb: 'post',
    path: '/portal/v1/groups/:groupId/support',
    authedOnly: true,
    noStore: true,
    handler: portal(threads.contactSupport, true),
  },
  {
    verb: 'post',
    path: '/portal/v1/groups/:groupId/appeals',
    authedOnly: true,
    noStore: true,
    handler: portal(threads.appeal, true),
  },
  {
    verb: 'post',
    path: '/portal/v1/groups/:groupId/replies',
    authedOnly: true,
    noStore: true,
    handler: portal(threads.reply, true),
  },
];
