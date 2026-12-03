// unknown routes
export const notFound = (req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
};

// errors that reach Express (bad JSON, oversized body, unexpected failures)
// Express recognizes an error handler by its 4 parameters, so keep `next` even though it is unused
export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) return next(err);

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ success: false, message: "Invalid JSON body" });
    }

    if (err.type === "entity.too.large") {
        return res.status(413).json({ success: false, message: "Request body too large" });
    }

    console.error(err);
    res.status(500).json({ success: false, message: "Internal server error" });
};