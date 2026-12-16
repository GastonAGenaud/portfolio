# Resultados de QA del portfolio

El panel de proyectos y del Playground muestra el último resultado de GitHub Actions en `develop`. Si el resumen de CI no está disponible, usa la última verificación local. El historial del Playground se limita a diez ejecuciones en el navegador del visitante.

El flujo `qa.yml` ejecuta Playwright, axe y Lighthouse. Para enviar la suite al servidor privado de VERA, se usan los secretos de Actions `VERA_URL` y `VERA_API_KEY` únicamente en pushes a `develop`. El panel público lee los totales de los artefactos de GitHub. No necesita credenciales de VERA.

La fecha corresponde al inicio de la corrida en UTC. Las pruebas simulan la API de contacto y no envían mensajes reales. La prueba táctil se omite en el proyecto de escritorio.

Para actualizar la captura, ejecutá la suite completa desde la raíz del repo, sin filtros. Usá una build local de producción y un entorno sin credenciales de VERA.

```sh
set -euo pipefail
npm run build
npm run start -- -p 3471 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
curl --fail --retry 10 --retry-connrefused --retry-delay 1 http://127.0.0.1:3471/ --output /dev/null
report=$(mktemp)
BASE_URL=http://127.0.0.1:3471 PLAYWRIGHT_JSON_OUTPUT_FILE="$report" npx playwright test --reporter=list,json --workers=2 --retries=0
node scripts/qa-snapshot.mjs "$report"
rm "$report"
```

Revisá el diff de `src/lib/content/qa-results.json` antes de publicar. El sitio solo incluye los conteos y la fecha. Para verlos actualizados, volvé a compilar.

## Conversiones

En los logs de ejecución de Vercel, filtrá por `portfolio_metric`. El evento `view` es una carga del documento. Los eventos `cv`, `project`, `contact_open`, `email` y `whatsapp` registran clics. Solo `contact_sent` indica una respuesta exitosa de la API de contacto. No equivale a entrega en la bandeja de entrada.

Los eventos incluyen sección, idioma y tipo de dispositivo. No se guardan identificadores de visitantes ni los campos del formulario en estos eventos. Se excluyen navegadores automatizados y la preferencia Do Not Track. Los datos están sujetos a la retención de logs del proyecto.
