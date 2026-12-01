import {
  DEFAULT_DESTINATIONS,
  DEFAULT_NAVIGATION,
  DEFAULT_PRIMARY_ACTION,
  DEFAULT_SECONDARY_ACTION,
} from "./_components/destinations-data";
import { DestinationsGallery } from "./_components/destinations-gallery";
import { HeroHeader } from "./_components/hero-header";
import { HeroSection } from "./_components/hero-section";

export default function Home() {
  return (
    <div className="min-h-svh overflow-x-clip bg-background text-foreground">
      <HeroHeader
        brand="Planejador de Viagens"
        navigation={DEFAULT_NAVIGATION}
        primaryAction={DEFAULT_PRIMARY_ACTION}
      />

      <main>
        <HeroSection
          eyebrow="Planeje cada detalhe da sua próxima jornada"
          title={
            <>
              Seu próximo destino.
              <br />
              Do sonho ao roteiro.
            </>
          }
          description={
            <>
              Organize roteiros, hospedagens e experiências em um só lugar.
              <br className="hidden sm:inline" /> Explore destinos pelo mundo e
              transforme planos em viagens inesquecíveis.
            </>
          }
          primaryAction={DEFAULT_PRIMARY_ACTION}
          secondaryAction={DEFAULT_SECONDARY_ACTION}
        />

        <DestinationsGallery
          destinations={DEFAULT_DESTINATIONS}
          duration={42}
        />
      </main>
    </div>
  );
}
