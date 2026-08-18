const db = require("../config/db");

// create or update RSVP
const createOrUpdateRsvp = async(req, res)=>{
    try{
        const {id: eventId} = req.params;
        const {status} = req.body;

        // validate rsvp status
        const allowedStatuses = ["going","maybe","declined"];

        if(!status || !allowedStatuses.includes(status)){
            return res.status(400).json({
                success: false,
                message: "Status must be going, maybe, or declined"
            });
        }

        // check whether event exists
        const [events] = await db.execute("SELECT id FROM events WHERE id = ?", [eventId]);

        if(events.length === 0){
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        // check whether user already has an RSVP
        const [existingRsvp] = await db.execute("SELECT id FROM rsvps WHERE event_id = ? AND user_id = ?", [eventId, req.user.id]);

        if(existingRsvp.length > 0){
            // update existing rsvp
            await db.execute(`UPDATE rsvps SET status = ? WHERE event_id = ? AND user_id = ?`, [status, eventId, req.user.id]);

            return res.status(200).json({
                success: true,
                message: "RSVP updated successfully",
                status
            })
        }

        // create new rsvp
        await db.execute(`INSERT INTO rsvps (event_id, user_id, status) VALUES (?, ?, ?)`, [eventId, req.user.id, status]);

        return res.status(201).json({
            success: true,
            message: "RSVP created successfully",
            status
        })
    }catch(error){
        console.error("RSVP error:", error)

        return res.status(500).json({
            success: false,
            message: "Failed to process RSVP"
        })
    }
}

// Get attendees for an event
const getEventRsvps = async(req, res)=>{
    try{
        const {id: eventId} = req.params;

        // check events
        const [events] = await db.execute("SELECT id FROM events WHERE id = ?", [eventId]);

        if(events.length === 0){
            return res.status(404).json({
                success: false,
                message: "Event not found"
            });
        }

        const [rsvps] = await db.execute(`SELECT r.id, r.status, u.id AS user_id, u.name, u.email FROM rsvps r INNER JOIN users u ON r.user_id = u.id WHERE r.event_id = ? ORDER BY r.status, u.name`, [eventId]);

        return res.status(200).json({
            success: true,
            attendees: rsvps
        });

    }catch(error){
        console.error("Get RSVPs error:", error)

        return res.status(500).json({
            success: false,
            message: "Failed to fetch attendees"
        })
    }
}

module.exports = {
    createOrUpdateRsvp, getEventRsvps
}