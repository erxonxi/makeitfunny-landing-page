import Section from "@/components/ui/Section";
import BioCard from "@/components/ui/BioCard";
import styles from "./page.module.css";

export const metadata = {
  title: "Biografía - Make It Funny",
  description:
    "Conoce más sobre Make It Funny, DJ y productor de Mentalcore, Acidcore y NeoRave",
};

export default function BioPage() {
  return (
    <div className="container">
      <Section title="Make It Funny">
        <BioCard
          content="Explorando mis límites con una filosofía clara: hagas lo que hagas, hazlo divertido."
          showMoreLink={false}
        />

        <div className={styles["bio-content"]}>
          <p>
            <b>Make It Funny.</b> El nombre puede invitar a una sonrisa irónica,
            una ceja levantada. Y esa es, precisamente, parte de la intención.
            Olvida la ligereza superficial; aquí la &quot;diversión&quot; se
            forja en el corazón de la intensidad sonora.
          </p>

          <p>
            Sumérgete en paisajes sonoros implacables donde reinan el Mentalcore
            hipnótico, el Acidcore corrosivo y la energía cruda y vibrante del
            NeoRave. Mi sonido es un viaje a través de texturas industriales,
            ritmos contundentes y atmósferas oscuras diseñadas para mover cuerpo
            y mente más allá de lo convencional.
          </p>

          <p>
            Entonces, ¿por qué <b>&quot;Make It Funny&quot;</b>?
          </p>

          <p>
            El nombre no busca la comedia fácil. Nace de una filosofía de vida
            grabada a fuego –y tinta–: &quot;Hagas lo que hagas, hazlo
            divertido&quot;. No se trata de restarle seriedad al sonido, sino de
            la actitud con la que se crea y se vive. Es la chispa que enciende
            la maquinaria en el estudio, la energía que busco transmitir en cada
            set. Es encontrar esa vía de escape catártica, esa euforia oscura
            que reside en la potencia del beat y la distorsión ácida.
          </p>

          <p>
            Como DJ y Productor novato, pero totalmente comprometido,{" "}
            <b>&quot;Make It Funny&quot;</b> es mi declaración de intenciones:
            explorar los rincones más duros de la electrónica underground sin
            perder esa perspectiva vital. Es mi vehículo para canalizar una
            energía implacable y compartirla, buscando esa conexión única que se
            crea en la pista de baile, en medio de un caos perfectamente
            orquestado.
          </p>

          <p>
            Esto no es música de fondo. Es una invitación a la inmersión total.
            Prepárate para experimentar la intensidad, la velocidad y, a su
            retorcida manera, la &quot;diversión&quot; que se esconde en el
            núcleo del sonido.
          </p>
        </div>
      </Section>
    </div>
  );
}
