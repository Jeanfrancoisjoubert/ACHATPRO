
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. VERIFICATION API
    if (
      request.method === "GET" &&
      url.pathname === "/health"
    ) {
      return Response.json({
        success: true,
        project: "ACHATPRO Marketplace",
        service: "achatpro-api",
        status: "online"
      });
    }

    // 2. VERIFICATION DATABASE D1
    if (
      request.method === "GET" &&
      url.pathname === "/db-check"
    ) {
      try {
        await env.DB.prepare("SELECT 1").first();

        return Response.json({
          success: true,
          database: "Connected"
        });
      } catch (error) {
        return Response.json({
          success: false,
          database: "Unavailable"
        }, { status: 503 });
      }
    }

    // 3. INSCRIPTION GRATUITE DES CLIENTS
    if (
      request.method === "POST" &&
      url.pathname === "/api/auth/register"
    ) {
      try {
        const body = await request.json();

        const fullName = String(body.full_name || "").trim();
        const email = String(body.email || "")
          .trim()
          .toLowerCase();
        const phone = String(body.phone || "").trim();
        const password = String(body.password || "");
        const country = String(body.country_code || "")
          .trim()
          .toUpperCase();
        const language = String(
          body.preferred_language || "fr"
        ).trim().toLowerCase();

        // VERIFICATION DES INFORMATIONS
        const validEmail =
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        const validPhone =
          /^\+[1-9]\d{7,14}$/.test(phone);

        if (
          fullName.length < 2 ||
          fullName.length > 120 ||
          !validEmail ||
          !validPhone ||
          password.length < 12 ||
          password.length > 128 ||
          !/^[A-Z]{2}$/.test(country) ||
          !["fr", "ht", "en"].includes(language)
        ) {
          return Response.json({
            success: false,
            message: "Informations invalides. Vérifiez les champs."
          }, { status: 400 });
        }

        // VERIFICATION DE L'EXISTENCE DU CLIENT
        const existing = await env.DB.prepare(
          "SELECT id FROM users WHERE email = ?"
        ).bind(email).first();

        if (existing) {
          return Response.json({
            success: false,
            message: "Cette adresse e-mail est déjà enregistrée."
          }, { status: 409 });
        }

        // PROTECTION DU MOT DE PASSE
        const encoder = new TextEncoder();

        const salt = crypto.getRandomValues(
          new Uint8Array(16)
        );

        const key = await crypto.subtle.importKey(
          "raw",
          encoder.encode(password),
          "PBKDF2",
          false,
          ["deriveBits"]
        );

        const hash = await crypto.subtle.deriveBits({
          name: "PBKDF2",
          salt: salt,
          iterations: 100000,
          hash: "SHA-256"
        }, key, 256);

        const toHex = bytes =>
          Array.from(bytes, b =>
            b.toString(16).padStart(2, "0")
          ).join("");

        const passwordHash =
          `pbkdf2-sha256$100000$${toHex(salt)}$${toHex(
            new Uint8Array(hash)
          )}`;

        // VERIFICATION DE LA STRUCTURE DE LA TABLE USERS
        const schema = await env.DB.prepare(
          "PRAGMA table_info(users)"
        ).all();

        if (!schema.results || schema.results.length === 0) {
          return Response.json({
            success: false,
            message: "La table users est introuvable."
          }, { status: 503 });
        }

        const idColumn = schema.results.find(
          column => column.name === "id"
        );

        if (!idColumn) {
          return Response.json({
            success: false,
            message: "La colonne id est introuvable."
          }, { status: 503 });
        }

        // PREPARATION DES DONNEES CLIENT
        const columns = [
          "full_name",
          "email",
          "phone",
          "password_hash",
          "country_code",
          "preferred_language",
          "status"
        ];

        const values = [
          fullName,
          email,
          phone,
          passwordHash,
          country,
          language,
          "PENDING"
        ];

        const idType = String(idColumn.type || "")
          .toUpperCase();

        if (idType === "TEXT") {
          columns.unshift("id");
          values.unshift(crypto.randomUUID());
        } else if (
          idType !== "INTEGER" ||
          idColumn.pk !== 1
        ) {
          return Response.json({
            success: false,
            message: "La structure de la colonne id doit être vérifiée."
          }, { status: 503 });
        }

        // GESTION DES DATES
        for (const name of ["created_at", "updated_at"]) {
          const column = schema.results.find(
            item => item.name === name
          );

          if (column && column.dflt_value == null) {
            columns.push(name);

            values.push(
              String(column.type || "").toUpperCase() === "INTEGER"
                ? Math.floor(Date.now() / 1000)
                : new Date().toISOString()
            );
          }
        }

        // ENREGISTREMENT DU CLIENT
        const placeholders = columns
          .map(() => "?")
          .join(", ");

        const inserted = await env.DB.prepare(
          `INSERT INTO users (${columns.join(", ")})
           VALUES (${placeholders})
           ON CONFLICT(email) DO NOTHING
           RETURNING id`
        ).bind(...values).first();

        if (!inserted) {
          return Response.json({
            success: false,
            message: "Cette adresse e-mail est déjà enregistrée."
          }, { status: 409 });
        }

        // CONFIRMATION DE L'INSCRIPTION
        return Response.json({
          success: true,
          message: "Votre compte ACHATPRO a été créé avec succès.",
          customer: {
            id: inserted.id,
            full_name: fullName,
            email: email,
            status: "PENDING",
            preferred_language: language
          }
        }, { status: 201 });

      } catch (error) {
        return Response.json({
          success: false,
          message: "Une erreur est survenue lors de l'inscription."
        }, { status: 500 });
      }
    }

    // 4. ROUTE INTROUVABLE
    return Response.json({
      success: false,
      message: "Route not found"
    }, { status: 404 });
  }
};
