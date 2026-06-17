"use server";

import * as ftp from "basic-ftp";
import { v4 as uuidv4 } from "uuid";
import { Readable } from "stream";

export async function uploadToFtp(fileBase64: string, folder: string) {
  const client = new ftp.Client();
  client.ftp.verbose = true;

  try {
    const host = process.env.CPANEL_FTP_HOST;
    const user = process.env.CPANEL_FTP_USER;
    const password = process.env.CPANEL_FTP_PASS;
    const port = Number(process.env.CPANEL_FTP_PORT) || 21;

    if (!host || !user || !password) {
      throw new Error("FTP credentials are not fully configured in the environment.");
    }

    // Connect to the FTP server
    await client.access({
      host,
      user,
      password,
      port,
      secure: false, // Set to true or 'implicit' depending on cPanel configuration. Many standard FTP drops don't mandate TLS immediately.
    });

    // We assume the FTP user lands directly in /home3/sabiwacu/sabiwakanatural.com/uploads
    // as per the user's cPanel configuration. If the FTP user lands in root, we might need to cd into uploads.
    // Let's ensure the folder exists inside the current FTP directory.
    await client.ensureDir(folder);

    // Extract mime type and base64 data
    const matches = fileBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      throw new Error("Invalid base64 string provided.");
    }

    const mimeType = matches[1];
    const imageBuffer = Buffer.from(matches[2], "base64");

    // Determine extension
    let ext = "png";
    if (mimeType.includes("jpeg") || mimeType.includes("jpg")) ext = "jpg";
    else if (mimeType.includes("webp")) ext = "webp";
    else if (mimeType.includes("gif")) ext = "gif";
    
    const filename = `${folder}/${uuidv4()}-${Date.now()}.${ext}`;

    // Convert Buffer to Readable Stream for basic-ftp
    const readableStream = new Readable();
    readableStream._read = () => {}; 
    readableStream.push(imageBuffer);
    readableStream.push(null);

    // Upload the file
    // We navigate to the root directory because filename includes the folder path
    await client.cd("/");
    await client.uploadFrom(readableStream, filename);

    // After upload, the client url will essentially be filename
    return { success: true, publicId: filename, url: `${process.env.NEXT_PUBLIC_UPLOADS_URL}/${filename}` };

  } catch (error: any) {
    console.error("FTP upload error:", error);
    return { success: false, error: error.message };
  } finally {
    client.close();
  }
}
