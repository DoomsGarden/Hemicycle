# Sonido de Hemicycle

Música de combate: «Duelo de tribunas», composición y arreglo creados para Hemicycle, 112 BPM en re menor. `combat-base.mp3` y `combat-layer.mp3` comparten la misma longitud. La base suena desde el primer turno; la segunda capa entra en 1,5 segundos cuando cualquiera supera 50 votos y se retira cuando ambos están a 50 o menos, sin reiniciar la pieza. `victory.mp3` (5,3 s) y `defeat.mp3` (5,1 s) son composiciones relacionadas y suenan una vez al cerrar el combate.

Selección de efectos aprobados: A para interfaz, error suave, cartas, moneda, defensa, curación, turno, sobres y recompensas; B para ataque normal y expulsión; C para ataque fuerte y reloj. Menú y ambiente corresponden a A. Los efectos y el menú se crearon por síntesis original. El ambiente es una textura abstracta, sin conversaciones, y está desactivado por defecto.

Los timbres de las composiciones orquestales proceden del banco TimGM6mb, interpretado con FluidSynth. TimGM6mb: copyright 2004 Tim Brechbill; 2010 David Bolton, distribuido por Debian bajo GPL-2. Fuente: https://github.com/musescore/musescore-old/commit/90c33ef9d87b3f5ff92efd3b07d89eb455fb1fef . No se redistribuye el banco SF2 ni FluidSynth en esta carpeta. Las melodías y arreglos son originales; los timbres sampleados no se presentan como grabaciones propias.

El sonido se inicia tras una interacción, admite volumen maestro, niveles independientes de música y efectos, interruptores de ambos canales y silencio total, se suspende en segundo plano y no requiere servicios externos. Los controles están en el menú principal → Opciones: volumen maestro, efectos y música, con interruptores independientes para los dos últimos. El ambiente, si estaba configurado, sigue el canal de efectos. Los archivos se guardan para uso sin conexión. Los recursos de desarrollo no forman parte del juego publicado.

## Música del menú y del combate en v34.0.0.1

En **Opciones → Sonido → Música del menú** se puede elegir el tema de cámara o uno de los cuatro temas festivos. **Automática** usa el calendario editorial si hay un tema vigente. La elección se guarda en el dispositivo y respeta los controles de volumen y silencio.

La carpeta `flow-review2` contiene el tema de cámara de la primera entrega y los cuatro arreglos nuevos de Google Flow Music. «La votación decisiva II» se reproduce con dos capas sincronizadas de 27,68 segundos. El acompañamiento suena durante la partida y el coro entra al superar 50 votos, con un fundido de 1,5 segundos. Los siete efectos adicionales proceden de la síntesis original de Veritas.
