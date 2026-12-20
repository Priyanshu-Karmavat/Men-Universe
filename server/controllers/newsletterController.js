
const Newsletter = require("../models/Newsletter");

const subscribeNewsletter = async (req, res) => {
  try {
    const { email } = req.body;

    // Validate email
    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email address.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      normalizedEmail.length > 254 ||
      !emailRegex.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // Check existing subscriber
    const existingSubscriber = await Newsletter.findOne({
      email: normalizedEmail,
    });

    if (existingSubscriber) {
      if (existingSubscriber.active) {
        return res.status(409).json({
          success: false,
          message: "This email is already subscribed!",
        });
      }

      // Reactivate an existing inactive subscription
      existingSubscriber.active = true;
      existingSubscriber.subscribedAt = new Date();

      await existingSubscriber.save();

      return res.status(200).json({
        success: true,
        message: "Welcome back to the MenUniverse community!",
      });
    }

    // Create subscriber
    await Newsletter.create({
      email: normalizedEmail,
    });

    return res.status(201).json({
      success: true,
      message: "Thank you for joining MenUniverse!",
    });
  } catch (error) {
    // Handle duplicate-key race condition
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This email is already subscribed!",
      });
    }

    console.error("Newsletter subscription error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to subscribe right now. Please try again.",
    });
  }
};

module.exports = {
  subscribeNewsletter,
};
