import type { ValidatedCatalogItemInput } from "@/lib/travel-item-validation"

export const CURATED_CATALOG_ITEMS: readonly ValidatedCatalogItemInput[] = [
  {
    slug: "rio-de-janeiro-experiencia",
    title: "Rio de Janeiro Essencial",
    subtitle: "5 noites · Cristo Redentor, Pão de Açúcar e praias da Zona Sul",
    imageUrl:
      "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=960&q=80",
    itemType: "package",
    priceInCents: 289000,
    currency: "BRL",
    location: {
      name: "Rio de Janeiro, Brasil",
      city: "Rio de Janeiro",
      country: "Brasil",
    },
  },
  {
    slug: "paris-roteiro-classico",
    title: "Paris Clássica & Museus",
    subtitle: "6 noites · Louvre, Torre Eiffel e passeio pelo Rio Sena",
    imageUrl:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=960&q=80",
    itemType: "destination",
    priceInCents: 745000,
    currency: "BRL",
    location: {
      name: "Paris, França",
      city: "Paris",
      country: "França",
    },
  },
  {
    slug: "kyoto-templos-tradicao",
    title: "Imersão Cultural em Kyoto",
    subtitle: "7 noites · Templos históricos, cerimônia do chá e Arashiyama",
    imageUrl:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=960&q=80",
    itemType: "activity",
    priceInCents: 920000,
    currency: "BRL",
    location: {
      name: "Kyoto, Japão",
      city: "Kyoto",
      country: "Japão",
    },
  },
  {
    slug: "santorini-vista-caldeira",
    title: "Santorini Vista para o Mar Egeu",
    subtitle: "4 noites · Hospedagem boutique em Oia com café da manhã",
    imageUrl:
      "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=960&q=80",
    itemType: "accommodation",
    priceInCents: 680000,
    currency: "BRL",
    location: {
      name: "Santorini, Grécia",
      city: "Santorini",
      country: "Grécia",
    },
  },
  {
    slug: "machu-picchu-trilha-andes",
    title: "Machu Picchu & Vale Sagrado",
    subtitle: "5 noites · Trem panorâmico, Cusco e visita guiada à cidadela",
    imageUrl:
      "https://images.unsplash.com/photo-1587595431973-160d0d94add1?auto=format&fit=crop&w=960&q=80",
    itemType: "package",
    priceInCents: 459000,
    currency: "BRL",
    location: {
      name: "Machu Picchu, Peru",
      city: "Cusco",
      country: "Peru",
    },
  },
  {
    slug: "roma-historia-gastronomia",
    title: "Roma Histórica & Gastronomia",
    subtitle: "5 noites · Coliseu, Vaticano e tour gastronômico em Trastevere",
    imageUrl:
      "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=960&q=80",
    itemType: "destination",
    priceInCents: 635000,
    currency: "BRL",
    location: {
      name: "Roma, Itália",
      city: "Roma",
      country: "Itália",
    },
  },
]
