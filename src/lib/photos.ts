export interface WeddingPhoto {
  id: string;
  src: string;
  title: string;
  chapter: "lago" | "cabana" | "campo";
  chapterLabel: string;
  caption: string;
  frameNumber: string;
  aspect: "portrait" | "tall";
}

export const WEDDING_PHOTOS: WeddingPhoto[] = [
  {
    id: "01",
    src: "/images/prewedding-01.jpg",
    title: "Contra a Luz do Entardecer",
    chapter: "campo",
    chapterLabel: "O Campo",
    caption: "Mãos dadas sob o último sol dourado da tarde.",
    frameNumber: "ROLL 01 / 01",
    aspect: "portrait",
  },
  {
    id: "02",
    src: "/images/prewedding-04.jpg",
    title: "Riso à Beira d'Água",
    chapter: "lago",
    chapterLabel: "O Lago",
    caption: "Onde o tempo desacelera e só importa o abraço.",
    frameNumber: "ROLL 01 / 02",
    aspect: "portrait",
  },
  {
    id: "03",
    src: "/images/prewedding-11.jpg",
    title: "Diante da Cabana Nº 1",
    chapter: "cabana",
    chapterLabel: "A Cabana",
    caption: "O olhar que diz sim muito antes do altar.",
    frameNumber: "ROLL 01 / 03",
    aspect: "portrait",
  },
  {
    id: "04",
    src: "/images/prewedding-08.jpg",
    title: "Horizonte Compartilhado",
    chapter: "lago",
    chapterLabel: "O Lago",
    caption: "Pés na água, olhos voltados para o mesmo futuro.",
    frameNumber: "ROLL 01 / 04",
    aspect: "portrait",
  },
  {
    id: "05",
    src: "/images/prewedding-03.jpg",
    title: "Luz de Fim de Tarde",
    chapter: "campo",
    chapterLabel: "O Campo",
    caption: "A leveza de quem encontrou casa no outro.",
    frameNumber: "ROLL 01 / 05",
    aspect: "portrait",
  },
  {
    id: "06",
    src: "/images/prewedding-07.jpg",
    title: "Pausa na Varanda",
    chapter: "cabana",
    chapterLabel: "A Cabana",
    caption: "Silêncio bom, pés descalços e conversa sem pressa.",
    frameNumber: "ROLL 01 / 06",
    aspect: "portrait",
  },
  {
    id: "07",
    src: "/images/prewedding-06.jpg",
    title: "Caminhando nas Águas",
    chapter: "lago",
    chapterLabel: "O Lago",
    caption: "Seguindo juntos, passo a passo, em qualquer maré.",
    frameNumber: "ROLL 01 / 07",
    aspect: "portrait",
  },
  {
    id: "08",
    src: "/images/prewedding-09.jpg",
    title: "Entre o Capim Dourado",
    chapter: "campo",
    chapterLabel: "O Campo",
    caption: "O calor do outono anunciando um novo capítulo.",
    frameNumber: "ROLL 01 / 08",
    aspect: "portrait",
  },
  {
    id: "09",
    src: "/images/prewedding-05.jpg",
    title: "Retrato no Lago",
    chapter: "lago",
    chapterLabel: "O Lago",
    caption: "Serenidade e certeza refletidas na água.",
    frameNumber: "ROLL 01 / 09",
    aspect: "portrait",
  },
  {
    id: "10",
    src: "/images/prewedding-02.jpg",
    title: "Arquitetura de Memórias",
    chapter: "cabana",
    chapterLabel: "A Cabana",
    caption: "Simetria simples para uma história verdadeira.",
    frameNumber: "ROLL 01 / 10",
    aspect: "portrait",
  },
  {
    id: "11",
    src: "/images/prewedding-10.jpg",
    title: "Vento no Campo",
    chapter: "campo",
    chapterLabel: "O Campo",
    caption: "Alegria espontânea sob o céu aberto.",
    frameNumber: "ROLL 01 / 11",
    aspect: "portrait",
  },
];
