import passportJwt from 'passport-jwt';
import { createHash } from 'node:crypto';
import { rAccount, rUsers, rExternalIdentities } from '#repos';
import Gateway from '#infrastructure/gateway.js';
import { UnauthorizedError } from '#errors';
import config from './config.js';

const { ExtractJwt, Strategy: JWTStrategy } = passportJwt;

export async function prepareUser(userId) {
  const user = await rUsers.find(userId);

  if (!user) return null;

  const roles = user.userRoles.map((role) => role.keyWord);
  const primaryRole = roles[0];

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    middleName: user.middleName,
    selectedGroupId: user.selectedGroupId,
    selectedGroup: user.selectedGroup ? {
      id: user.selectedGroup.id,
      code: user.selectedGroup.code,
      name: user.selectedGroup.name,
    } : null,
    roles,
    role: primaryRole,
    keyWord: primaryRole,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export default (passport) => {
  const opts = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderWithScheme('JWT'),
    secretOrKey: config.jwtSecret,
  };

  passport.use(new JWTStrategy(opts, async (jwtPayload, done) => {
    try {
      const { identityId, userId } = jwtPayload;
      const digest = createHash('sha256').update(JSON.stringify(jwtPayload)).digest('hex');
      if (await rAccount.findRevocation({ digest })) return done(null, false);
      if (identityId !== undefined && !await rExternalIdentities.isLinked({
        identityId,
        userId,
      })) {
        return done(null, false);
      }
      const user = await prepareUser(userId);

      if (!user) {
        return done(null, false);
      }

      return done(null, user, {
        session: { digest, expiresAt: new Date(jwtPayload.exp * 1000) },
        identityId,
      });
    } catch (error) {
      console.error('JWT Strategy error:', error);
      return done(error, false);
    }
  }));

  return {
    initialize() {
      return passport.initialize();
    },

    authenticate(req, res, next) {
      const authHeader = req.headers.authorization || '';
      const [scheme, token] = authHeader.split(' ');

      if (!token || scheme !== 'JWT') {
        return sendError(res, new UnauthorizedError());
      }

      return passport.authenticate('jwt', {
        session: false,
      }, (err, user, info) => {
        if (err) {
          console.error('Passport authentication error:', err);
          return sendError(res, err);
        }

        if (!user) {
          return sendError(res, new UnauthorizedError('Невалидный токен'));
        }

        req.user = user;
        req.identityId = info?.identityId;
        req.authSession = info?.session;
        req.context = req.context || {};
        req.context.user = user;

        return next();
      })(req, res, next);
    },
  };
};

function sendError(res, error) {
  const { error: responseError, statusCode } = Gateway.errorHandler(error);
  return res.status(statusCode).json({
    error: responseError,
  });
}
