interface Package {
  nome: string;
  valor: string;
  qtdFotos: string;
}

interface ServiceTypeDefault {
  type: string;
  pacotes: Package[];
}

const serviceTypeDefaults: ServiceTypeDefault[] = [
  {
    type: "ACOMPANHAMENTO",
    pacotes: [
      { nome: "Mensal Básico", valor: "90.00", qtdFotos: "3" },
      { nome: "Mensal Detalhado", valor: "150.00", qtdFotos: "6" },
      { nome: "Premium Anual", valor: "2200.00", qtdFotos: "110" },
      { nome: "Anual 3 fotos/mês", valor: "900.00", qtdFotos: "33" },
      { nome: "Anual 6 fotos/mês", valor: "1500.00", qtdFotos: "66" },
    ],
  },
  {
    type: "ALBUM",
    pacotes: [
      { nome: "Fotolivro 20x20cm", valor: "500.00", qtdFotos: "N/A" },
      { nome: "Fotolivro 25x25cm", valor: "600.00", qtdFotos: "N/A" },
      { nome: "Fotolivro 30x30cm", valor: "700.00", qtdFotos: "N/A" },
      { nome: "Premium Acrílico 25x25cm", valor: "900.00", qtdFotos: "N/A" },
      { nome: "Premium Acrílico 30x30cm", valor: "1200.00", qtdFotos: "N/A" },
      { nome: "Premium Acrílico 30x45cm", valor: "1400.00", qtdFotos: "N/A" },
      { nome: "Premium Madeira 25x25cm", valor: "1400.00", qtdFotos: "N/A" },
      { nome: "Premium Madeira 30x30cm", valor: "1800.00", qtdFotos: "N/A" },
      { nome: "Premium Madeira 30x45cm", valor: "2000.00", qtdFotos: "N/A" },
      { nome: "Revista 20x30cm", valor: "120.00", qtdFotos: "N/A" },
    ],
  },
  {
    type: "ANIVERSARIO",
    pacotes: [
      { nome: "Ensaio de 1 ano (3 fotos)", valor: "70.00", qtdFotos: "3" },
      { nome: "Ensaio de 1 ano (5 fotos)", valor: "100.00", qtdFotos: "5" },
      { nome: "Ensaio de 1 ano (10 fotos)", valor: "150.00", qtdFotos: "10" },
      {
        nome: "Smash + Aniversário (50 fotos)",
        valor: "600.00",
        qtdFotos: "50",
      },
      {
        nome: "Smash + Aniversário (ilimitado)",
        valor: "1500.00",
        qtdFotos: "ILIMITADAS",
      },
    ],
  },
  {
    type: "CASAL",
    pacotes: [
      { nome: "Pacote 1 - Estúdio", valor: "300.00", qtdFotos: "10" },
      { nome: "Pacote 3 - Externo", valor: "400.00", qtdFotos: "20" },
      { nome: "Pacote 4 - Externo", valor: "1000.00", qtdFotos: "ILIMITADAS" },
    ],
  },
  {
    type: "CASAMENTO",
    pacotes: [
      { nome: "Pacote 1", valor: "500.00", qtdFotos: "30" },
      { nome: "Pacote 2", valor: "2000.00", qtdFotos: "100" },
      { nome: "Pacote 3", valor: "3000.00", qtdFotos: "ILIMITADAS" },
      { nome: "Pacote Diamante", valor: "4000.00", qtdFotos: "ILIMITADAS" },
    ],
  },
  {
    type: "DIA_DAS_MAES",
    pacotes: [
      { nome: "Pacote 1", valor: "150.00", qtdFotos: "6" },
      { nome: "Pacote 2", valor: "200.00", qtdFotos: "10" },
      { nome: "Pacote Premium", valor: "1000.00", qtdFotos: "ILIMITADAS" },
    ],
  },
  {
    type: "ENSAIO_FAMILIA",
    pacotes: [
      {
        nome: "Pacote 1 - Estúdio (fundo branco ou boho)",
        valor: "300.00",
        qtdFotos: "10",
      },
      { nome: "Pacote 2 - Externo", valor: "400.00", qtdFotos: "20" },
      { nome: "Pacote 3 - Externo", valor: "1000.00", qtdFotos: "ILIMITADAS" },
    ],
  },
  {
    type: "ENSAIO_FEMININO",
    pacotes: [
      { nome: "Pacote 1 - Estúdio", valor: "300.00", qtdFotos: "10" },
      { nome: "Pacote 2 - Estúdio", valor: "400.00", qtdFotos: "20" },
      {
        nome: "Pacote 3 - Estúdio ou Externo",
        valor: "1000.00",
        qtdFotos: "ILIMITADAS",
      },
    ],
  },
  {
    type: "ENSAIO_GESTANTE",
    pacotes: [
      {
        nome: "Estúdio Fundo Liso (10 fotos)",
        valor: "300.00",
        qtdFotos: "10",
      },
      {
        nome: "Estúdio Fundo Liso (20 fotos)",
        valor: "500.00",
        qtdFotos: "20",
      },
      {
        nome: "Estúdio Fundo Liso (30 fotos + álbum)",
        valor: "1000.00",
        qtdFotos: "30",
      },
      { nome: "Estúdio Boho (10 fotos)", valor: "300.00", qtdFotos: "10" },
      { nome: "Estúdio Boho (20 fotos)", valor: "500.00", qtdFotos: "20" },
      {
        nome: "Estúdio Boho (30 fotos + álbum)",
        valor: "1000.00",
        qtdFotos: "30",
      },
      {
        nome: "Estúdio Boho + Fundo Liso (20 fotos)",
        valor: "600.00",
        qtdFotos: "20",
      },
      {
        nome: "Estúdio Boho + Fundo Liso (40 fotos + álbum)",
        valor: "1200.00",
        qtdFotos: "40",
      },
      { nome: "Externo (20 fotos)", valor: "600.00", qtdFotos: "20" },
      { nome: "Externo (ilimitado)", valor: "1000.00", qtdFotos: "ILIMITADAS" },
      {
        nome: "Externo (ilimitado + álbum)",
        valor: "1500.00",
        qtdFotos: "ILIMITADAS",
      },
      {
        nome: "Acompanhamento Gestacional (3 ensaios + álbum)",
        valor: "1000.00",
        qtdFotos: "30",
      },
    ],
  },
  {
    type: "ENSAIO_INFANTIL",
    pacotes: [
      { nome: "Pacote 1 - Estúdio", valor: "300.00", qtdFotos: "10" },
      {
        nome: "Pacote 2 - Estúdio ou Externo",
        valor: "500.00",
        qtdFotos: "20",
      },
      {
        nome: "Pacote 3 - Estúdio ou Externo",
        valor: "1000.00",
        qtdFotos: "ILIMITADAS",
      },
    ],
  },
  {
    type: "EVENTO",
    pacotes: [
      { nome: "StoryMaker - Casamento (4h)", valor: "600.00", qtdFotos: "0" },
      {
        nome: "StoryMaker - Casamento (6h + making of)",
        valor: "800.00",
        qtdFotos: "0",
      },
      { nome: "StoryMaker - Aniversário (2h)", valor: "300.00", qtdFotos: "0" },
      { nome: "StoryMaker - Aniversário (4h)", valor: "400.00", qtdFotos: "0" },
    ],
  },
  {
    type: "FORMATURA",
    pacotes: [
      { nome: "Pacote 1 (2 famílias)", valor: "300.00", qtdFotos: "10" },
      { nome: "Pacote 1 (3 famílias)", valor: "200.00", qtdFotos: "10" },
      { nome: "Pacote 2 (2 famílias)", valor: "400.00", qtdFotos: "20" },
      { nome: "Pacote 2 (3 famílias)", valor: "300.00", qtdFotos: "20" },
      {
        nome: "Pacote 3 (2 famílias)",
        valor: "1100.00",
        qtdFotos: "ILIMITADAS",
      },
      {
        nome: "Pacote 3 (3 famílias)",
        valor: "1000.00",
        qtdFotos: "ILIMITADAS",
      },
    ],
  },
  {
    type: "INSTITUCIONAL",
    pacotes: [
      { nome: "Pacote 1 - Estúdio (2 looks)", valor: "300.00", qtdFotos: "10" },
      {
        nome: "Pacote 2 - Estúdio ou Trabalho",
        valor: "400.00",
        qtdFotos: "20",
      },
      {
        nome: "Pacote 3 - Estúdio e Trabalho",
        valor: "500.00",
        qtdFotos: "30",
      },
    ],
  },
  {
    type: "MEMORIAS_POLAROID",
    pacotes: [
      { nome: "Álbum + 40 fotos", valor: "750.00", qtdFotos: "40" },
      { nome: "Álbum + 50 fotos", valor: "800.00", qtdFotos: "50" },
      { nome: "Caixa + 80 fotos", valor: "1200.00", qtdFotos: "80" },
      {
        nome: "Caixa + 100 fotos + desconto no Storymaker",
        valor: "1300.00",
        qtdFotos: "100",
      },
    ],
  },
  {
    type: "NEWBORN",
    pacotes: [
      { nome: "Pacote 1", valor: "300.00", qtdFotos: "5" },
      { nome: "Pacote 2", valor: "400.00", qtdFotos: "10" },
      { nome: "Pacote 3", valor: "1000.00", qtdFotos: "ILIMITADAS" },
    ],
  },
  {
    type: "PARTO",
    pacotes: [
      { nome: "Pacote 1 - Cesárea", valor: "500.00", qtdFotos: "ILIMITADAS" },
      {
        nome: "Pacote 2 - Cesárea + 10 fotos gestante",
        valor: "700.00",
        qtdFotos: "ILIMITADAS",
      },
      {
        nome: "Pacote 3 - Cesárea + 10 fotos newborn",
        valor: "800.00",
        qtdFotos: "ILIMITADAS",
      },
      {
        nome: "Pacote 4 - Cesárea + 10 fotos gestante + 10 fotos newborn",
        valor: "1100.00",
        qtdFotos: "ILIMITADAS",
      },
    ],
  },
  {
    type: "SMASH_THE_CAKE",
    pacotes: [
      { nome: "Pacote 1", valor: "300.00", qtdFotos: "10" },
      { nome: "Pacote 2", valor: "400.00", qtdFotos: "20" },
      { nome: "Pacote 3", valor: "700.00", qtdFotos: "ILIMITADAS" },
    ],
  },
];

export default serviceTypeDefaults;
