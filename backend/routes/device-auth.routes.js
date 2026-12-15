const router = require("express").Router();
const controller = require("../controllers/device-auth.controller");
const validate = require("../validators/auth.validator");
const { available, authenticate } = require("../middleware/device-session.middleware");

router.use(available);
router.post("/auth/otp/request", validate("requestOtp"), controller.requestOtp);
router.post("/auth/otp/verify", validate("verifyOtp"), controller.verifyOtp);
router.post("/auth/refresh", validate("refresh"), controller.refresh);
router.post("/auth/logout", authenticate, validate("empty"), controller.logout);
router.get("/users/me", authenticate, controller.getProfile);
router.patch("/users/me", authenticate, validate("profile"), controller.updateProfile);
router.delete("/users/me", authenticate, controller.deleteAccount);
router.get("/devices", authenticate, controller.listDevices);
router.delete("/devices/:id", authenticate, validate("device", "params"), controller.revokeDevice);

module.exports = router;
