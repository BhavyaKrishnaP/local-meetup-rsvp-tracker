const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { getAllEvents, getEventById, createEvent, updateEvent, deleteEvent } = require("../controllers/eventController");
const router = express.Router();

// public
router.get("/", getAllEvents);
router.get("/:id", getEventById);

// protected
router.post("/", authMiddleware, createEvent);
router.put("/:id", authMiddleware, updateEvent);
router.delete("/:id", authMiddleware, deleteEvent);

module.exports = router;