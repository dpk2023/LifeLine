const Notification = require("../models/Notification");

const createNotification = async ({
  user,
  title,
  message,
  type,
  relatedRequest = null,
}) => {
  try {
    if (!user) return null;

    const notification = await Notification.create({
      user,
      title,
      message,
      type,
      relatedRequest,
    });

    return notification;
  } catch (error) {
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

module.exports = createNotification;