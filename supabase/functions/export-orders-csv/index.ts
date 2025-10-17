import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

serve(async (req: Request) => {
  try {
    console.log("Exportação de pedidos em CSV iniciada...");

    const mockData = [
      ["Order ID", "Cliente", "Total"],
      ["1", "Bruno Nunes", "149.90"],
      ["2", "Maria Silva", "230.00"],
    ];

    const csv = mockData.map((row) => row.join(",")).join("\n");

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": "attachment; filename=orders.csv",
      },
      status: 200,
    });
  } catch (error) {
    console.error("Erro ao exportar pedidos:", error);
    return new Response(
      JSON.stringify({ error: "Falha ao gerar CSV" }),
      { status: 400 }
    );
  }
});
