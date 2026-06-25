# 🏀 STREETBALL — Baloncesto con físicas 2.5D

Un juego de baloncesto arcade con **físicas reales en tiempo real**, **IA que toma decisiones**
y profundidad 3D simulada sobre un render 2D (Canvas). Pensado como **base sólida y escalable**,
no como prototipo desechable.

Mezcla la sensación de NBA Jam / NBA Street / Basketball Stars con identidad propia.

---

## ▶️ Cómo ejecutar

Los módulos ES no cargan por `file://`, así que usa el servidor incluido (sin dependencias):

```bash
cd basketball-game
node server.js
# abre http://localhost:5191
```

## 🎮 Controles

| Acción | Control |
|---|---|
| Mover | `WASD` / Flechas |
| Sprint | `Shift` |
| **Cargar tiro** | Mantén **clic** (arrastra para potencia) |
| **Lanzar** | Suelta el clic |
| Pasar | `Espacio` (en ataque) |
| Robar / Tapón | Clic cerca del rival (en defensa) |
| Saltar (rebote/defensa) | `Espacio` |
| Pausa | `Esc` |

El sistema **drag-and-shoot** muestra una trayectoria estimada y un aro de impacto:
**verde = canasta**, **amarillo = fallo**. La habilidad está en clavar la potencia para la distancia.

---

## 🧱 Arquitectura (modular)

```
src/
├── core/         Motor base: bucle, estado, input, cámara, proyección 2.5D, mates
│   ├── constants.js   ← TODO el balance/tuning vive aquí
│   ├── projection.js  ← mundo (x,y,z) → pantalla (perspectiva trapezoidal)
│   ├── camera.js      ← follow + zoom dinámico + shake
│   ├── input.js       ← ratón (principal) + teclado + táctil
│   └── game.js        ← máquina de estados MENU/PLAYING/PAUSED/RESULT
├── physics/      Ball (X/Y/Z, gravedad, rebotes, spin) + Hoop (aro, tablero, canasta)
├── entities/     Player (movimiento con inercia, fatiga, salto) + Court (render cancha)
├── ai/           Personalities (5 perfiles) + AIController (utilidad por decisiones)
├── animation/    Animator (máquina de estados procedural, interpolada, sin sprites)
├── render/       Renderer (sombras dinámicas, figuras, trail, capas de profundidad)
├── effects/      Particles (pool: swish, mate, robo, confeti, fuego)
├── audio/        AudioEngine (SFX 100% sintetizados con Web Audio, sin archivos)
├── ui/           HUD (marcador, reloj, energía, racha, momentum, banners) + Menu (DOM)
└── match/        Match (orquestador: equipos, posesión, marcador, modos, momentum)
```

### Pilares implementados
- **Física 3D real** sobre 2D: el balón tiene X/Y/Z → arcos parabólicos, alley-oops, tapones, rebotes reales.
- **Profundidad simulada**: escalado por profundidad, sombras dinámicas, capas, perspectiva de cancha.
- **IA por utilidad**: cada agente *puntúa* (tirar/penetrar/pasar/defender/robar/rebotear) — no persigue la pelota.
- **5 personalidades**: Tirador, Penetrador, Equilibrado, Defensivo, Estrella (pesos sobre el mismo motor).
- **Movimiento con peso**: aceleración, desaceleración e inercia (no hay deslizamiento).
- **Fatiga**: correr/saltar/defender gasta energía → menos velocidad, salto y precisión.
- **Drag-and-shoot** con línea de potencia, trayectoria y zona de impacto.
- **Modos**: Práctica, Tiros Libres, Concurso de Triples, 1v1, 3v3, Supervivencia, Desafío.
- **Momentum & racha**: a 3 canastas seguidas el equipo se enciende ("en llamas").
- **Cámara cinematográfica**: follow, zoom en jugadas, sacudidas en mates/tapones.
- **HUD + menús** con transiciones suaves (fade/escala/deslizamiento).

---

## 🔧 Notas de diseño (físicas)

- Los tiros son **balísticos puros** (sin resistencia de aire) para que el solucionador de
  apuntado sea exacto y predecible.
- Cada lanzamiento se **designa canasta/fallo en el release** según la ventana de potencia
  (escalada por habilidad, fatiga y presión defensiva). Una canasta entra limpia; un fallo
  recibe física completa de aro/tablero. Resultado: **justo y basado en habilidad**, no aleatorio.
- El aro, el tablero y el suelo son colisionadores 3D reales.

---

## 🗺️ Roadmap (preparado para crecer)

La arquitectura está lista para añadir, sin reescribir el core:
- 🌐 Multijugador online (el estado del `Match` es serializable)
- 👥 Sistema de equipos y plantillas
- 🎽 Modo carrera, torneos, temporadas
- 🛠️ Editor de jugadores (los atributos ya son data-driven)
- 🔊 Banda sonora y comentarista
- 📈 Más animaciones y tipos de mate/pase

> Prioridad de diseño: que se sienta **divertido, fluido y sorprendentemente inteligente**
> desde la primera partida.
