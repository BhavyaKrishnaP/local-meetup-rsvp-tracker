const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { createOrUpdateRsvp, getEventRsvps } = require("../controllers/rsvpController");
const router = express.Router();

// protected - create or update rsvp
router.post("/events/:id/rsvp", authMiddleware, createOrUpdateRsvp);

// public - view attendees
router.get("/events/:id/rsvps", getEventRsvps);

module.exports = router;