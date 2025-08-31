import { useRouter } from "next/router";
import PagamentoDetalhePage from "../../src/pages/PagamentoDetalhe";

export default function PagamentoDetalhe() {
  const router = useRouter();
  const { id } = router.query;

  if (!id || typeof id !== "string") {
    return <div>Carregando...</div>;
  }

  return <PagamentoDetalhePage paymentId={id} />;
}
