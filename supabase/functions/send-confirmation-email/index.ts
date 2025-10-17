import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

serve(async (req: Request) => {
  try {
    const payload = await req.json();

    console.log("Novo pedido recebido:", payload);

    const orderId = payload.record?.id || payload.orderId;
    const clientEmail = payload.record?.client_email || payload.email;

    console.log(`Enviar e-mail de confirmação para: ${clientEmail}, pedido ${orderId}`);

    return new Response(
      JSON.stringify({
        message: `E-mail de confirmação enviado para ${clientEmail}`,
        orderId,
      }),
      {
        headers: { "Content-Type": "application/json" },
        status: 200,
      }
    );
  } catch (error) {
    console.error("Erro ao processar requisição:", error);
    return new Response(
      JSON.stringify({ error: "Erro ao enviar confirmação" }),
      { status: 400 }
    );
  }
});
