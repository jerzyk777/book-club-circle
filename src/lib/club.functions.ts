// Funkcje serwera klubu. Cały dostęp do bazy idzie tędy: serwer sprawdza hasło
// klubu i dopiero wtedy czyta/zapisuje dane kluczem service_role.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { normalizePassword } from "./text";

const COVERS_BUCKET = "covers";
const MAX_COVER_BYTES = 2 * 1024 * 1024;

export type Book = {
  id: string;
  title: string;
  author: string;
  category: string | null;
  recommendedBy: string;
  description: string | null;
  coverUrl: string | null;
  createdBy: string;
  createdAt: string;
};

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

class WrongPasswordError extends Error {
  constructor() {
    super("ZLE_HASLO");
  }
}

async function requirePassword(password: string) {
  const db = await admin();
  const { data, error } = await db
    .from("club_settings")
    .select("password")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw new Error(`Nie udało się sprawdzić hasła: ${error.message}`);
  if (!data || normalizePassword(data.password) !== normalizePassword(password)) {
    throw new WrongPasswordError();
  }
  return db;
}

const password = z.string().max(200);
const name = z.string().trim().min(1).max(60);

export const checkPassword = createServerFn({ method: "POST" })
  .validator(z.object({ password }))
  .handler(async ({ data }) => {
    try {
      await requirePassword(data.password);
      return { ok: true as const };
    } catch (e) {
      if (e instanceof WrongPasswordError) return { ok: false as const };
      throw e;
    }
  });

export const listBooks = createServerFn({ method: "POST" })
  .validator(z.object({ password }))
  .handler(async ({ data }): Promise<Book[]> => {
    const db = await requirePassword(data.password);
    const { data: rows, error } = await db
      .from("books")
      .select("*")
      .is("deleted_at", null)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      author: r.author,
      category: r.category,
      recommendedBy: r.recommended_by,
      description: r.description,
      coverUrl: r.cover_path
        ? db.storage.from(COVERS_BUCKET).getPublicUrl(r.cover_path).data.publicUrl
        : null,
      createdBy: r.created_by,
      createdAt: r.created_at,
    }));
  });

const coverInput = z.object({
  base64: z.string().max(Math.ceil((MAX_COVER_BYTES * 4) / 3) + 8),
  type: z.enum(["image/jpeg", "image/png", "image/webp"]),
});

export const saveBook = createServerFn({ method: "POST" })
  .validator(
    z.object({
      password,
      actor: name,
      id: z.string().uuid().optional(),
      title: z.string().trim().min(1).max(300),
      author: z.string().trim().min(1).max(300),
      category: z.string().trim().max(60).nullable(),
      recommendedBy: name,
      description: z.string().trim().max(5000).nullable(),
      // undefined = bez zmian, null = usuń okładkę, obiekt = nowa okładka
      cover: coverInput.nullable().optional(),
    }),
  )
  .handler(async ({ data }) => {
    const db = await requirePassword(data.password);

    let coverPath: string | null | undefined = undefined;
    if (data.cover === null) coverPath = null;
    if (data.cover) {
      const bytes = Uint8Array.from(atob(data.cover.base64), (c) => c.charCodeAt(0));
      if (bytes.byteLength > MAX_COVER_BYTES) throw new Error("Zdjęcie jest za duże.");
      const ext = data.cover.type.split("/")[1];
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await db.storage
        .from(COVERS_BUCKET)
        .upload(path, bytes, { contentType: data.cover.type, upsert: false });
      if (error) throw new Error(`Nie udało się zapisać zdjęcia: ${error.message}`);
      coverPath = path;
    }

    const fields = {
      title: data.title,
      author: data.author,
      category: data.category || null,
      recommended_by: data.recommendedBy,
      description: data.description || null,
      updated_by: data.actor,
      ...(coverPath !== undefined ? { cover_path: coverPath } : {}),
    };

    if (data.id) {
      const { error } = await db
        .from("books")
        .update({ ...fields, updated_at: new Date().toISOString() })
        .eq("id", data.id)
        .is("deleted_at", null);
      if (error) throw new Error(error.message);
      return { id: data.id };
    }

    const { data: row, error } = await db
      .from("books")
      .insert({ ...fields, created_by: data.actor })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: row.id };
  });

// „Usunięcie” tylko ukrywa książkę – zostaje w bazie i w historii zmian.
export const deleteBook = createServerFn({ method: "POST" })
  .validator(z.object({ password, actor: name, id: z.string().uuid() }))
  .handler(async ({ data }) => {
    const db = await requirePassword(data.password);
    const now = new Date().toISOString();
    const { error } = await db
      .from("books")
      .update({ deleted_at: now, updated_at: now, updated_by: data.actor })
      .eq("id", data.id)
      .is("deleted_at", null);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
