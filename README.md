# Surco

Un tocadiscos para Spotify en la pantalla de inicio de [OmaLauncher](https://github.com/SimonSchubert/omalauncher).

**[Probar la demo](https://bauliere.github.io/surco/)** · [Descargar el widget OWL](https://raw.githubusercontent.com/Bauliere/surco/main/widgets/bauliere/surco/widget.owl) · [English guide](widgets/bauliere/surco/README.md)

![Secuencia del cambio de vinilo](images/Cambio-de-vinilo.png)

El brazo se levanta, el vinilo sale del plato y la siguiente portada entra en su lugar. La demo usa pistas ilustradas de muestra y funciona sin audio. En Android, Surco lee la sesión de reproducción de Spotify que expone OmaLauncher.

## Instalar

1. Abre la [demo](https://bauliere.github.io/surco/) en Chrome para Android y toca **Abrir en OmaLauncher**. Necesitas una versión compatible con OWL 23.
2. Revisa el widget compartido y elige **Agregar a la página** o **Reemplazar**. Dale un espacio de 4 × 4.
3. Reproduce una canción en Spotify y vuelve al inicio. Si te lo pide, toca el disco y concede a **Widgets de Omalauncher** acceso a notificaciones para leer la sesión multimedia.

Si el navegador bloquea la importación y usas Linux en Oma, copia [widget.owl](widgets/bauliere/surco/widget.owl) como `~/.config/omalauncher/widgets/Surco.owl`. El widget funciona localmente. Las portadas se procesan en el teléfono.

## Controles

| Acción | Resultado |
| --- | --- |
| Tocar el disco o la tecla central | Pausar o reanudar |
| Usar anterior o siguiente | Retirar la aguja y cambiar de disco |
| Tocar las flechas cruzadas | Alternar el aleatorio |
| Deslizar esa tecla hacia arriba | Solicitar el aleatorio inteligente |
| Tocar el contador | Alternar entre tiempo restante y transcurrido |
| Tocar la escala de tiempo | Ir a ese punto si Spotify permite buscar |
| Tocar el título | Abrir Spotify |
| Mover el selector de 33⅓ y 45 rpm | Cambiar la velocidad visual sin alterar el audio |

Las acciones de aleatorio dependen de la sesión. Si faltan, Surco abre el reproductor. Al cambiar desde Spotify, la etiqueta del disco que sale muestra el título anterior porque Oma solo conserva la portada actual.

## Acabados

![Seis acabados con la misma portada](images/Paletas.png)

La corredera inferior izquierda guarda tu elección. La **A** sigue el tema de Oma. El **vinilo** toma el color de la carcasa y de la tecla central de la portada en Android 13 o superior. Si falta la portada o el teléfono carece de ese soporte, usa los colores de Oma.

## Desarrollo

El código editable está en [src](src). Con Python 3.11 o superior, `python src/pack.py` reconstruye el widget y la demo a partir de los recursos incluidos.

Para regenerar las piezas y comprobar la interacción instala Node.js, `playwright-core` y Chromium. Define `CHROME_PATH` si usas tu propio ejecutable de Chromium.

```shell
npm install --no-save playwright-core
npx playwright-core install chromium
node src/parts.cjs
python src/pack.py
node src/inspect.cjs
```

Las vistas de tema se dibujan con el modelo web, la posición A y los [colores de Oma](https://github.com/SimonSchubert/omalauncher/tree/70ca38d8d71eb3ad322d599b18f1e29c81933a8d/app/src/main/assets/themes). Se usan ilustraciones originales de muestra. El fragmento en [i18n](i18n) contiene la descripción en español.

Con el [comprobador oficial](https://github.com/SimonSchubert/omarchy-widgets/tree/main/tools) y Java 17 puedes compilar el widget y simular sesiones de reproducción.

```shell
java -jar owl.jar review . widgets/bauliere/surco/widget.owl
java -cp owl.jar tests/SurcoSmoke.java widgets/bauliere/surco/widget.owl all es
java -cp owl.jar tests/VerifySurco.java docs/index.html widgets/bauliere/surco/widget.owl
```

[Instagram @Bauliere_](https://www.instagram.com/Bauliere_/) · [GitHub Bauliere](https://github.com/Bauliere) · [MIT © 2026 Bauliere](LICENSE)
