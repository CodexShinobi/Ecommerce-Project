import multer from "multer";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif"];

// With no filename option, multer stores uploads in the OS temp folder under
// random names, so a client-supplied filename never reaches the disk.
const upload = multer({
  storage: multer.diskStorage({}),
  limits: { fileSize: 5 * 1024 * 1024, files: 4 },
  fileFilter: (req, file, callback) => {
    if (ALLOWED.includes(file.mimetype)) return callback(null, true);
    const error = new Error("Images must be JPG, PNG, WebP or AVIF.");
    error.status = 400;
    callback(error);
  },
});

export default upload;
