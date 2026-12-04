// Guards bot admin-only routes: checks header name + email against .env
const botAdminAuth = (req, res, next) => {
  const email = (req.header("x-admin-email") || "").trim().toLowerCase();
  const name = (req.header("x-admin-name") || "").trim().toLowerCase();

  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const adminName = (process.env.ADMIN_NAME || "").trim().toLowerCase();

  if (!adminEmail || !email || !name || email !== adminEmail || name !== adminName) {
    return res.status(403).json({
      success: false,
      message: "Admin access denied",
    });
  }

  next();
};

module.exports = botAdminAuth;