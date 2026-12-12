'use strict';

const { randomUUID, randomBytes } = require('crypto');

const newId = () => randomUUID();

const newTicketCode = () => randomBytes(5).toString('hex').toUpperCase();

module.exports = { newId, newTicketCode };
