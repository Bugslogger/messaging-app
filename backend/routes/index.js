const express = require("express");

const router = express.Router();

router.get("/health", (req, res) => res.json({ data: { status: "ok", service: "backend" }, meta: { requestId: req.requestId } }));
router.get("/ready", (req, res) => res.json({ data: { status: "ready" }, meta: { requestId: req.requestId } }));

module.exports = router;
