import { db } from "../../helpers/db";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { schema, InputType } from "./download_GET.schema";
import { URL } from "url";

export async function handle(request: Request) {
  try {
    await getServerUserSession(request);

    const url = new URL(request.url, `http://${request.headers.get("host")}`);
    const imageId = url.searchParams.get("imageId");

    const input: InputType = schema.parse({
      imageId: imageId ? parseInt(imageId, 10) : undefined,
    });

    const image = await db
      .selectFrom("images")
      .select(["imageData", "contentType", "filename"])
      .where("id", "=", input.imageId)
      .executeTakeFirst();

    if (!image) {
      return new Response(JSON.stringify({ error: "Image not found." }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    const imageBuffer = Buffer.from(image.imageData, "base64");

    return new Response(imageBuffer, {
      headers: {
        "Content-Type": image.contentType,
        "Content-Disposition": `attachment; filename="${image.filename}"`,
        "Content-Length": imageBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Error downloading image:", error);
    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: error instanceof Error ? 400 : 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}