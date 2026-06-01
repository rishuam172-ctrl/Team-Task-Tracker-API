import {
  Organization,
  User,
  RefreshToken,
  sequelize,
} from "../models/index.js";
import {
  signAccessToken,
  generateRefreshToken,
  hashToken,
  refreshTokenExpiry,
} from "../utils/jwt.js";
import { Errors } from "../utils/errors.js";
import config from "../config/config.js";
import { slugify, uniqueSlug } from "../utils/slugify.js";

const register = async ({ orgName, name, email, password }) => {
  return sequelize.transaction(async (t) => {
    const baseSlug = slugify(orgName);

    const existing = await Organization.findOne({
      where: { slug: baseSlug },
      transaction: t,
    });

    const slug = existing ? uniqueSlug(orgName) : baseSlug;

    let org;
    try {
      org = await Organization.create(
        { name: orgName, slug },
        { transaction: t },
      );
    } catch (err) {
      if (err instanceof UniqueConstraintError) {
        org = await Organization.create(
          { name: orgName, slug: uniqueSlug(orgName) },
          { transaction: t },
        );
      } else {
        throw err;
      }
    }

    const user = await User.create(
      {
        organization_id: org.id,
        name,
        email,
        password_hash: password,
        role: "ADMIN",
      },
      { transaction: t },
    );

    const tokens = await _issueTokenPair(user, null, null, t);
    return { org, user, ...tokens };
  });
};

async function login({ email, password, ip, userAgent }) {
  const user = await User.findOne({ where: { email, is_active: true } });
  if (!user) throw Errors.unauthorized("Invalid email or password");

  const valid = await user.comparePassword(password);
  if (!valid) throw Errors.unauthorized("Invalid email or password");

  const tokens = await _issueTokenPair(user, ip, userAgent);
  return { user, ...tokens };
}

async function refreshTokens({ token, ip, userAgent }) {
  const tokenHash = hashToken(token);
  const stored = await RefreshToken.findOne({
    where: { token_hash: tokenHash },
    include: [{ model: User, as: "user" }],
  });

  if (!stored || !stored.isActive()) {
    if (stored) {
      await RefreshToken.update(
        { is_revoked: true },
        { where: { user_id: stored.user_id } },
      );
    }
    throw Errors.unauthorized("Refresh token is invalid or expired");
  }

  return sequelize.transaction(async (t) => {
    await stored.update({ is_revoked: true }, { transaction: t });

    const tokens = await _issueTokenPair(stored.user, ip, userAgent, t);

    await stored.update(
      { replaced_by: tokens._newRefreshTokenId },
      { transaction: t },
    );

    return { user: stored.user, ...tokens };
  });
}

async function logout(token) {
  const tokenHash = hashToken(token);
  const stored = await RefreshToken.findOne({
    where: { token_hash: tokenHash },
  });
  if (stored) {
    await stored.update({ is_revoked: true });
  }
}

//  Internal helpers

async function _issueTokenPair(user, ip, userAgent, transaction = null) {
  const accessToken = signAccessToken({
    userId: user.id,
    orgId: user.organization_id,
    role: user.role,
  });

  const rawRefresh = generateRefreshToken();
  const tokenHash = hashToken(rawRefresh);
  const expiresAt = refreshTokenExpiry();

  const rtRecord = await RefreshToken.create(
    {
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: expiresAt,
      ip_address: ip,
      user_agent: userAgent,
    },
    { transaction },
  );

  return {
    accessToken,
    refreshToken: rawRefresh,
    _newRefreshTokenId: rtRecord.id,
  };
}

export { register, login, refreshTokens, logout };
