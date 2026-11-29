export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET" &&
        url.pathname === "/health") {
      return Response.json({
        success: true,
        project: "ACHATPRO Marketplace",
        service: "achatpro-api",
        status: "online"
      });
    }

    if (request.method === "GET" &&
        url.pathname === "/db-check") {
      try {
        await env.DB.prepare("SELECT 1").first();
        return Response.json({
          success: true,
          database: "Connected"
        });
      } catch {
        return Response.json({
          success: false,
          database: "Unavailable"
        }, { status: 503 });
      }
    }

    if (request.method === "POST" &&
        url.pathname === "/api/auth/register") {

      if (!env.REGISTRATION_TEST_SECRET ||
          request.headers.get("Authorization") !==
          `Bearer ${env.REGISTRATION_TEST_SECRET}`) {
        return Response.json({
          success: false,
          message: "Registration restricted"
        }, { status: 403 });
      }

      try {
        const body = await request.json();

        const fullName = String(body.full_name || "").trim();
        const email = String(body.email || "").trim().toLowerCase();
        const phone = String(body.phone || "").trim();
        const password = String(body.password || "");
        const country = String(body.country_code || "").toUpperCase();
        const language = String(body.preferred_language || "fr");

        if (fullName.length < 2 ||
            fullName.length > 120 ||
            !/^[a-z0-9._+-]+@example\.com$/.test(email) ||
            !/^\+[1-9]\d{7,14}$/.test(phone) ||
            password.length < 12 ||
            password.length > 128 ||
            !/^[A-Z]{2}$/.test(country) ||
            !["fr", "ht", "en"].includes(language)) {
          return Response.json({
            success: false,
            message: "Invalid test registration data"
          }, { status: 400 });
        }

        const existing = await env.DB.prepare(
          "SELECT id FROM users WHERE email = ?"
        ).bind(email).first();

        if (existing) {
          return Response.json({
            success: false,
            message: "Email already registered"
          }, { status: 409 });
        }

        const encoder = new TextEncoder();
        const salt = crypto.getRandomValues(new Uint8Array(16));

        const key = await crypto.subtle.importKey(
          "raw",
          encoder.encode(password),
          "PBKDF2",
          false,
          ["deriveBits"]
        );

        const hash = await crypto.subtle.deriveBits({
          name: "PBKDF2",
          salt,
          iterations: 100000,
          hash: "SHA-256"
        }, key, 256);

        const toHex = bytes =>
          Array.from(bytes, b =>
            b.toString(16).padStart(2, "0")
          ).join("");

        const passwordHash =
          `pbkdf2-sha256$100000$${toHex(salt)}$${toHex(new Uint8Array(hash))}`;

        const schema = await env.DB.prepare(
          "PRAGMA table_info(users)"
        ).all();

        const idColumn = schema.results.find(
          column => column.name === "id"
        );

        const columns = [
          "full_name", "email", "phone",
          "password_hash", "country_code",
          "preferred_language", "status"
        ];

        const values = [
          fullName, email, phone,
          passwordHash, country, language, "PENDING"
        ];

        if (idColumn?.type.toUpperCase() === "TEXT") {
          columns.unshift("id");
          values.unshift(crypto.randomUUID());
        } else if (
          idColumn?.type.toUpperCase() !== "INTEGER" ||
          idColumn.pk !== 1
        ) {
          return Response.json({
            success: false,
            message: "Database schema requires verification"
          }, { status: 503 });
        }

        for (const name of ["created_at", "updated_at"]) {
          const column = schema.results.find(c => c.name === name);

          if (column && column.dflt_value == null) {
            columns.push(name);
            values.push(
              column.type.toUpperCase() === "INTEGER"
                ? Math.floor(Date.now() / 1000)
                : new Date().toISOString()
            );
          }
        }

        const placeholders = columns.map(() => "?").join(", ");

        const inserted = await env.DB.prepare(
          `INSERT INTO users (${columns.join(", ")})
           VALUES (${placeholders})
           ON CONFLICT(email) DO NOTHING
           RETURNING id`
        ).bind(...values).first();

        if (!inserted) {
          return Response.json({
            success: false,
            message: "Email already registered"
          }, { status: 409 });
        }

        return Response.json({
          success: true,
          message: "Test account created",
          status: "PENDING",
          mode: "TEST"
        }, { status: 201 });

      } catch {
        return Response.json({
          success: false,
          message: "Registration failed"
        }, { status: 500 });
      }
    }

    return Response.json({
      success: false,
      message: "Route not found"
    }, { status: 404 });
  }
};

// ACHATPRO Marketplace - Registration TEST
