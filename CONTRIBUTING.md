# Cómo colaborar

Gracias por querer ayudar. No hace falta saber programar: lo que más sirve es
contar cómo funcionó el sitio con estudiantes de verdad.

## Si eres docente o estudiante

- **Encontraste un error:** [cuéntalo aquí](https://github.com/ElmerAntonio/ajedrez-aula/issues/new?template=fallo.yml).
  Di en qué página ocurrió, qué hiciste y qué equipo usabas.
- **Tienes una idea:** [propónla aquí](https://github.com/ElmerAntonio/ajedrez-aula/issues/new?template=tarea.yml).
  Explica qué problema resuelve en tu aula.
- **Hablas ngäbere u otra lengua originaria:** nos interesa traducir el sitio,
  siempre con hablantes nativos. Escríbenos como idea.

Necesitas una cuenta gratuita de GitHub. Todo lo que escribas es público, así
que **no incluyas nombres, fotos ni otros datos de estudiantes**.

## Si programas

El sitio es HTML, CSS y JavaScript, sin dependencias ni compilación.

1. Haz un *fork* del repositorio y crea una rama.
2. Abre el sitio con un servidor local: `python3 -m http.server`, y entra en
   `http://localhost:8000`.
3. Haz un cambio pequeño y concreto. Para algo grande, abre antes una idea y lo
   conversamos.
4. Ejecuta `node tests/comprobar.mjs`. Debe terminar con «Todo bien».
5. Abre un *pull request* y explica qué cambia y cómo lo probaste.

Ten en cuenta lo siguiente:

- Debe funcionar en teléfonos sencillos y equipos viejos, y sin internet después
  de la primera visita.
- No se aceptan cuentas, publicidad, analítica ni recogida de datos.
- Si cambias un archivo del sitio, sube el número de `VERSION` en `sw.js`. Si
  agregas una página o un recurso que se usa sin internet, añádelo a `PRECACHE`.
- Si agregas una página, copia las etiquetas del `<head>` de otra, cambia su
  título, descripción y dirección, y añádela a `sitemap.xml`.
- Los textos van en español claro y con su traducción al inglés.
- Usa solo imágenes, sonidos y textos propios o con licencia que lo permita, e
  indica de dónde salieron.

## Licencia de tus aportes

Al enviar un cambio aceptas que se publique con la misma
[licencia del proyecto](LICENSE), CC BY-NC-SA 4.0.

## Trato

Por aquí pasan docentes y menores de edad. Escribe con respeto. Se retirarán los
mensajes ofensivos o que expongan datos personales.
