export interface DestinationItem {
  src: string;
  alt: string;
  city: string;
  country: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface ActionLink {
  label: string;
  href: string;
}

export const DEFAULT_DESTINATIONS: DestinationItem[] = [
  {
    src: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=960&q=80",
    alt: "Vista panorâmica do Rio de Janeiro com o Cristo Redentor e a Baía de Guanabara ao entardecer",
    city: "Rio de Janeiro",
    country: "Brasil",
  },
  {
    src: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=960&q=80",
    alt: "Torre Eiffel iluminada sobre os telhados clássicos de Paris",
    city: "Paris",
    country: "França",
  },
  {
    src: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=960&q=80",
    alt: "Rua histórica tradicional em Kyoto com pagode ao fundo no Japão",
    city: "Kyoto",
    country: "Japão",
  },
  {
    src: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=960&q=80",
    alt: "Casas brancas e cúpulas azuis de Santorini com vista para o Mar Egeu",
    city: "Santorini",
    country: "Grécia",
  },
  {
    src: "https://images.unsplash.com/photo-1587595431973-160d0d94add1?auto=format&fit=crop&w=960&q=80",
    alt: "Cidadela inca de Machu Picchu cercada pelas montanhas dos Andes",
    city: "Machu Picchu",
    country: "Peru",
  },
  {
    src: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=960&q=80",
    alt: "Coliseu de Roma sob luz dourada no centro histórico da Itália",
    city: "Roma",
    country: "Itália",
  },
  {
    src: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=960&q=80",
    alt: "Horizonte de Manhattan em Nova York com arranha-céus ao pôr do sol",
    city: "Nova York",
    country: "Estados Unidos",
  },
  {
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=960&q=80",
    alt: "Picos nevados e vales alpinos sob céu limpo nos Alpes Suíços",
    city: "Alpes Suíços",
    country: "Suíça",
  },
];

export const DEFAULT_NAVIGATION: NavItem[] = [
  { label: "Destinos", href: "/explorar" },
  { label: "Explorar", href: "/explorar" },
];

export const DEFAULT_PRIMARY_ACTION: ActionLink = {
  label: "Planejar minha viagem",
  href: "/explorar",
};

export const DEFAULT_SECONDARY_ACTION: ActionLink = {
  label: "Explorar destinos",
  href: "/explorar",
};
