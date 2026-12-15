const express = require("express");

const router = express.Router();

router.get("/health", (req, res) => res.json({ data: { status: "ok", service: "backend" }, meta: { requestId: req.requestId } }));
router.get("/ready", async (req, res, next) => {
  try {
    const checks = await req.app.locals.dependencies.check();
    const ready = Object.values(checks).every((value) => value === "up");
    res.status(ready ? 200 : 503).json({ data: { status: ready ? "ready" : "not_ready", checks }, meta: { requestId: req.requestId } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
