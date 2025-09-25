const express = require('express');
const router = express.Router();
const { registerParticipant, getParticipants } = require('../controllers/registrationController');

router.post('/', registerParticipant);
router.get('/', getParticipants);

module.exports = router;
