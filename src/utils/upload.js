import multer from "multer";
import path from "path";
import fs from "fs";

export const createUploader = (fieldName, folderName) => {

  // Ensure folder exists
  const uploadPath = `uploads/${folderName}`;
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const id = req.params.id || Date.now(); // fallback if no id
      cb(null, `${folderName}_${id}${ext}`);
    }
  });

  return multer({ storage }).single(fieldName);
};