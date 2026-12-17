import { v2 } from "cloudinary";
import { env } from "../env.js";

v2.config({
  secure: true,
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_SECRET_KEY,
});
export { v2 as cloudinary };
