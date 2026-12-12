# Issue tracker

Los tickets y las especificaciones viven en GitHub Issues de `jlizancandela/portafolio`. Usa `gh` con `--repo jlizancandela/portafolio`.

- Consulta con `gh issue view` y `gh issue list`.
- Publica con `gh issue create`. Pasa los cuerpos de varias líneas con `--body-file`.
- Gestiona etiquetas con `gh issue edit`, comentarios con `gh issue comment` y cierres con `gh issue close`.
- Usa subincidencias y dependencias nativas de GitHub. Un ticket está desbloqueado cuando todos sus bloqueadores están cerrados.

**PRs as a request surface: no.**

## Wayfinding

Usa una incidencia con la etiqueta `wayfinder:map` como mapa y vincula los tickets como subincidencias. Aplica la etiqueta `wayfinder:<tipo>` según el trabajo. Elige el primer ticket abierto, desbloqueado y sin asignar en el orden del mapa.
