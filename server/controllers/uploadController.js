const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

exports.uploadProductImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one image.",
      });
    }

    const uploadToCloudinary = (file) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "menuniverse/products",
            resource_type: "image",
          },
          (error, result) => {
            if (error) return reject(error);

            resolve({
              url: result.secure_url,
              publicId: result.public_id,
            });
          }
        );

        streamifier.createReadStream(file.buffer).pipe(stream);
      });
    };

    const uploadedImages = await Promise.all(
      req.files.map(uploadToCloudinary)
    );

    return res.status(200).json({
      success: true,
      message: "Images uploaded successfully.",
      images: uploadedImages,
    });
  } catch (error) {
    console.error("Image upload error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to upload product images.",
    });
  }
};