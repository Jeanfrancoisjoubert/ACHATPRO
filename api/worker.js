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

    return Response.json({
      success: false,
      message: "Route not found"
    }, { status: 404 });
  }
};
// ACHATPRO - Initial automated deployment
