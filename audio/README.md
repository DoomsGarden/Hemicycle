# Sonido de Hemicycle

Música de combate: «Duelo de tribunas», composición y arreglo creados para Hemicycle, 112 BPM en re menor. `combat-base.mp3` y `combat-layer.mp3` comparten la misma longitud. La base suena desde el primer turno; la segunda capa entra en 1,5 segundos cuando cualquiera supera 50 votos y se retira cuando ambos están a 50 o menos, sin reiniciar la pieza. `victory.mp3` (5,3 s) y `defeat.mp3` (5,1 s) son composiciones relacionadas y suenan una vez al cerrar el combate.

Selección de efectos aprobados: A para interfaz, error suave, cartas, moneda, defensa, curación, turno, sobres y recompensas; B para ataque normal y expulsión; C para ataque fuerte y reloj. Menú y ambiente corresponden a A. Los efectos y el menú se crearon por síntesis original. El ambiente es una textura abstracta, sin conversaciones, y está desactivado por defecto.

Los timbres de las composiciones orquestales proceden del banco TimGM6mb, interpretado con FluidSynth. TimGM6mb: copyright 2004 Tim Brechbill; 2010 David Bolton, distribuido por Debian bajo GPL-2. Fuente: https://github.com/musescore/musescore-old/commit/90c33ef9d87b3f5ff92efd3b07d89eb455fb1fef . No se redistribuye el banco SF2 ni FluidSynth en esta carpeta. Las melodías y arreglos son originales; los timbres sampleados no se presentan como grabaciones propias.

El sonido admite volumen maestro, niveles independientes de música y efectos, interruptores de ambos canales y silencio total. Se suspende en segundo plano y funciona con archivos locales. Los controles están en el menú principal → Opciones. El ambiente sigue el canal de efectos. Los archivos se guardan para uso sin conexión.

## Música del menú y del combate en v34.0.0.1

En **Opciones → Sonido → Música del menú** se puede elegir entre once temas. **Automática** usa el calendario editorial si hay un tema vigente. La elección se guarda en el dispositivo y respeta los controles de volumen y silencio.

El tema habitual es «Entre escaños». Los temas festivos son «Noche de panderetas» (Navidad), «Vals a contrarreloj» (Año Nuevo), «Primer farol» (Año Nuevo Lunar) y «Coplas de la tribuna» (Carnaval).

El selector también incluye «Pulso de bancada», «Moción de medianoche», «Distrito neón», «La última sesión», «Quórum en movimiento» y «Turno de réplica». Las tomas completas están en `flow-review2/full`. Cada bucle conserva la composición y enlaza la cadencia con el comienzo. Preparar el juego sin conexión descarga también estas pistas.

En esa misma carpeta, «La votación decisiva II» usa dos capas sincronizadas a partir de la toma completa. La cadencia enlaza con la entrada en un bucle de 2 minutos y 29,08 segundos. El acompañamiento suena durante la partida y el coro entra progresivamente durante 1,5 segundos cuando se superan los 50 votos. Los siete efectos adicionales proceden de la síntesis original de Veritas.

La presentación sincroniza la aparición del logo y de Iniciar con el primer compás cuando el navegador permite el audio automático y la pista está lista. Si el navegador exige un gesto o la descarga tarda, Iniciar queda disponible y la música se puede activar desde el botón de entrada.
