# Resultados de QA del portfolio

El panel de /projects y /es/projects muestra una captura de la suite de Playwright del portfolio. La fecha corresponde al inicio de la corrida en UTC. Las pruebas simulan la API de contacto y no envían mensajes reales. La prueba táctil se omite en el proyecto de escritorio.

Para actualizar la captura, ejecutá la suite completa desde la raíz del repo, sin filtros. Usá una build local de producción y un entorno sin credenciales de VERA.

```sh
set -euo pipefail
yarn build
yarn start -p 3471 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
curl --fail --retry 10 --retry-connrefused --retry-delay 1 http://127.0.0.1:3471/ --output /dev/null
report=$(mktemp)
BASE_URL=http://127.0.0.1:3471 PLAYWRIGHT_JSON_OUTPUT_FILE="$report" yarn playwright test --reporter=list,json --workers=3 --retries=0
node scripts/qa-snapshot.mjs "$report"
rm "$report"
```

Revisá el diff de `src/lib/content/qa-results.json` antes de publicar. El sitio solo incluye los conteos y la fecha. Para verlos actualizados, volvé a compilar.

## Conversiones

En los logs de ejecución de Vercel, filtrá por `portfolio_metric`. El evento `view` es una carga del documento. Los eventos `cv`, `project`, `contact_open`, `email` y `whatsapp` registran clics. Solo `contact_sent` indica una respuesta exitosa de la API de contacto. No equivale a entrega en la bandeja de entrada.

Los eventos incluyen sección, idioma y tipo de dispositivo. No se guardan identificadores de visitantes ni los campos del formulario en estos eventos. Se excluyen navegadores automatizados y la preferencia Do Not Track. Los datos están sujetos a la retención de logs del proyecto.
