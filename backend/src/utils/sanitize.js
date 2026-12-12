'use strict';

function publicUser(user) {
  if (!user) return null;
  const { passwordHash, refreshToken, ...rest } = user;
  return rest;
}

module.exports = { publicUser };
