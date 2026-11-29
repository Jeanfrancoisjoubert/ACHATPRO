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
  return Response.json({
    success: true,
    service: "ACHATPRO Registration",
    status: "ready_for_configuration"
  });
    }return Response.json({
      success: false,
      message: "Route not found"
    }, { status: 404 });
  }
};
// ACHATPRO - Initial automated deployment
