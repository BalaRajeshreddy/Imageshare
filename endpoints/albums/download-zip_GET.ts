import { schema } from "./download-zip_GET.schema";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";
import JSZip from "jszip";
import { NotAuthenticatedError } from "../../helpers/getSetServerSession";
import superjson from "superjson";

export async function handle(request: Request): Promise<Response> {
  try {
    await getServerUserSession(request);

    const url = new URL(request.url, `http://${request.headers.get("host")}`);
    const { searchParams } = url;
    const albumId = searchParams.get("albumId");

    const validatedInput = schema.parse({
      albumId: albumId ? parseInt(albumId, 10) : undefined,
    });

    const album = await db
      .selectFrom("albums")
      .select(["id", "name"])
      .where("id", "=", validatedInput.albumId)
      .executeTakeFirst();

    if (!album) {
      return new Response(
        superjson.stringify({ error: "Album not found" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const images = await db
      .selectFrom("images")
      .select(["filename", "imageData"])
      .where("albumId", "=", validatedInput.albumId)
      .execute();

    const zip = new JSZip();

    if (images.length > 0) {
      for (const image of images) {
        // Assuming imageData is a data URL like 'data:image/png;base64,iVBORw0KGgo...'
        const base64Data = image.imageData.split(",")[1];
        if (base64Data) {
          zip.file(image.filename, base64Data, { base64: true });
        }
      }
    }

    const zipContent = await zip.generateAsync({ type: "nodebuffer" });
    const albumNameSlug = album.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();

    return new Response(zipContent, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${albumNameSlug || 'album'}.zip"`,
      },
    });
  } catch (error) {
    if (error instanceof NotAuthenticatedError) {
      return new Response(
        superjson.stringify({ error: "Authentication required" }),
        {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
    if (error instanceof Error) {
      console.error("Error downloading album zip:", error);
      return new Response(superjson.stringify({ error: error.message }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(
      superjson.stringify({ error: "An unknown error occurred" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}