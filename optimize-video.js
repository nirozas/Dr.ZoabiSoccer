import { execFile } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const inputVideo = process.argv[2] ?? path.join(__dirname, "hero-vid-source.mp4");
const outputVideo = path.join(__dirname, "public", "hero-vid-optimized.mp4");

console.log(`Optimizing video for scrubbing: ${inputVideo} -> ${outputVideo}`);

execFile(
  "ffmpeg",
  [
    "-y",
    "-i",
    inputVideo,
    "-vf",
    "scale=1280:542",
    "-c:v",
    "libx264",
    "-g",
    "1",
    "-crf",
    "24",
    "-preset",
    "slow",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-an",
    outputVideo,
  ],
  (err, _stdout, stderr) => {
    if (err) {
      console.error("Error optimizing video:", err.message);
      if (stderr) console.error(stderr);
      process.exit(1);
    }
    console.log("Optimization complete: public/hero-vid-optimized.mp4");
  },
);
