import express from "express";
import multer from "multer";
import {put} from "@vercel/blob";
import { connectDB } from "./db.js";
import Image from "./models/Image.js";

await connectDB();

const app = express();

//저ㅇ적 파일 (HTML, CSS, JS 등) 제공
app.use("/", express.static("./public"));

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB 제한
});

const port = process.env.PORT;
app.listen(port, () => {
  console.log(`Server running on port: ${port}`);
});

app.post("/api/images", upload.single("image"), async (req, res) => {
  try {
    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const file = req.file;

    // Vercel Blob 스토리지에 파일 업로드
    const blob = await put(`uploads/${Date.now()}_${file.originalname}`, file.buffer, {
      access: "public",
      addRandomSuffix: true,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });

    //MongoDB에 이미지 메타데이터 저장
    const imageDoc = await Image.create({
      url: blob.url,
      originalName: file.originalname,
      size: file.size,
    });

    res.status(201).json(imageDoc);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to upload image" });
  }
});

app.get("/api/images", async (req, res) => {
  try {
    const images = await Image.find().sort({ createdAt: -1 });
    res.json(images);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch images" });
  }
});
