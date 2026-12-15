const handle = (operation, status = 200) => async (req, res, next) => {
  try {
    const data = await operation(req.app.locals.authService, req);
    res.status(status).json({ data, meta: { requestId: req.requestId } });
  } catch (error) { next(error); }
};

module.exports = {
  requestOtp: handle((service, req) => service.requestOtp(req.validated, req.ip), 202),
  verifyOtp: handle((service, req) => service.verifyOtp(req.validated)),
  refresh: handle((service, req) => service.refresh(req.validated)),
  logout: handle((service, req) => service.logout(req.actor)),
  getProfile: handle((service, req) => service.getProfile(req.actor)),
  updateProfile: handle((service, req) => service.updateProfile(req.actor, req.validated)),
  listDevices: handle((service, req) => service.listDevices(req.actor)),
  revokeDevice: handle((service, req) => service.revokeDevice(req.actor, req.validated.id)),
  deleteAccount: handle((service, req) => service.deleteAccount(req.actor)),
};
