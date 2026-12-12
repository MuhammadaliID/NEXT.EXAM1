'use strict';

const bcrypt = require('bcrypt');

const ROUNDS = 10;

const hashPassword = (password) => bcrypt.hash(password, ROUNDS);

const comparePassword = (password, hash) => bcrypt.compare(password, hash);

module.exports = { hashPassword, comparePassword };
