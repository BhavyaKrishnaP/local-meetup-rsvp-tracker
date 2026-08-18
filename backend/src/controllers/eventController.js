const db = require("../config/db");

const getAllEvents = async(req, res)=>{
    try{
        const [events] = await db.execute(`SELECT e.id, e.title, e.description, e.location, e.event_date, e.created_by, e.created_at, u.name AS creator_name FROM events e INNER JOIN users u ON e.created_by = u.id ORDER BY e.event_date ASC`);

        res.status(200).json({
            success: true,
            events
        })
    }catch(error){
        console.error("Get events error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch events"
        });
    }
};

const getEventById = async(req, res)=>{
    try{
        const { id } = req.params;
        const [events] = await db.execute(`SELECT e.id, e.title, e.description, e.location, e.event_date, e.created_by, e.created_at, e.updated_at, u.name AS creator_name FROM events e INNER JOIN users u ON e.created_by = u.id WHERE e.id = ?`, [id]);

        if(events.length === 0){
            return res.status(404).json({
                success: false,
                message: "Event not found"
            })
        }

        res.status(200).json({
            success: true,
            event: events[0]
        })
    }catch(error){
        console.error("Get event error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch event"
        });
    }
};

const createEvent = async(req, res)=>{
    try{
        const { title, description, location, event_date } = req.body;

        if(!title || !location || !event_date){
            return res.status(400).json({
                success: false,
                message: "Title, location and event date are required"
            })
        }

        const [result] = await db.execute(`INSERT INTO events (title, description, location, event_date, created_by) VALUES (?, ?, ?, ?, ?)`, [title, description || null, location, event_date, req.user.id]);

        const [events] = await db.execute(`SELECT e.id, e.title, e.description, e.location, e.event_date, e.created_by, e.created_at, u.name AS creator_name FROM events e INNER JOIN users u ON e.created_by = u.id WHERE e.id = ?`, [result.insertId]);

        res.status(201).json({
            success: true,
            message: "Event created successfully",
            event: events[0]
        });
    }catch(error){
        console.error("Create event error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create event"
        });
    }
};

const updateEvent = async(req, res)=>{
    try{
        const { id } = req.params;
        const { title, description, location, event_date } = req.body;

        if(!title || !location || !event_date){
            return res.status(400).json({
                success: false,
                message: "Title, location and event date are required"
            })
        }

        const [events] = await db.execute("SELECT id, created_by FROM events WHERE id = ?", [id]);

        if(events.length === 0){
            return res.status(404).json({
                success: false,
                message: "Event not found"
            })
        }

        if(events[0].created_by !== req.user.id){
            return res.status(403).json({
                success: false,
                message: "You can only edit your own events"
            })
        }

        await db.execute(`UPDATE events SET title = ?, description = ?, location = ?, event_date = ? WHERE id = ?`, [title, description || null, location, event_date, id]);

        res.status(200).json({
            success: true,
            message: "Event updated successfully"
        })
    }catch(error){
        console.error("Update event error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update event"
        });
    }
};

const deleteEvent = async(req, res)=>{
    try{
        const { id } = req.params;
        const [events] = await db.execute("SELECT id, created_by FROM events WHERE id = ?", [id]);

        if(events.length === 0){
            return res.status(404).json({
                success: false,
                message: "Event not found"
            })
        }

        if(events[0].created_by !== req.user.id){
            return res.status(403).json({
                success: false,
                message: "You can only delete your own events"
            })
        }

        await db.execute("DELETE FROM events WHERE id = ?", [id]);

        res.status(200).json({
            success: true,
            message: "Event deleted successfully"
        })
    }catch(error){
        console.error("Delete event error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete event"
        });
    }
};

module.exports = {getAllEvents, getEventById, createEvent, updateEvent, deleteEvent}