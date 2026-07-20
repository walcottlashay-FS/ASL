#!/usr/bin/env bash

set -euo pipefail

BASE_URL="http://localhost:3000"
RESPONSE_FILE="$(mktemp)"

trap 'rm -f "$RESPONSE_FILE"' EXIT

section() {
  echo
  echo "=================================================="
  echo "$1"
  echo "=================================================="
}

pause_demo() {
  echo
  read -r -p "Press Enter to continue..." _
}

request() {
  local label="$1"
  local method="$2"
  local endpoint="$3"
  local expected_status="$4"
  local data="${5:-}"
  local status

  section "$label"

  if [ -n "$data" ]; then
    echo "curl -X $method $BASE_URL$endpoint \\"
    echo '  -H "Content-Type: application/json" \'
    echo "  -d '$data'"

    status=$(curl -sS \
      -o "$RESPONSE_FILE" \
      -w "%{http_code}" \
      -X "$method" \
      "$BASE_URL$endpoint" \
      -H "Content-Type: application/json" \
      -d "$data")
  else
    echo "curl -X $method $BASE_URL$endpoint"

    status=$(curl -sS \
      -o "$RESPONSE_FILE" \
      -w "%{http_code}" \
      -X "$method" \
      "$BASE_URL$endpoint")
  fi

  echo
  python3 -m json.tool "$RESPONSE_FILE" 2>/dev/null || cat "$RESPONSE_FILE"
  echo
  echo "HTTP Status: $status"

  if [ "$status" != "$expected_status" ]; then
    echo "ERROR: Expected HTTP $expected_status but received HTTP $status."
    exit 1
  fi
}

section "RESETTING DATABASE"

echo "Undoing old migrations..."
docker compose exec -T node npx sequelize-cli db:migrate:undo:all >/dev/null

echo "Running fresh migrations..."
docker compose exec -T node npx sequelize-cli db:migrate >/dev/null

echo "Restarting the API..."
docker compose restart node >/dev/null

for attempt in {1..30}; do
  if curl -sS "$BASE_URL" >/dev/null 2>&1; then
    break
  fi

  sleep 1
done

echo "Database reset complete. The demonstration will use IDs starting at 1."

request \
  "API HOME ROUTE" \
  "GET" \
  "/" \
  "200"

pause_demo

section "CREATE OPERATIONS"

request \
  "CREATE GALAXY" \
  "POST" \
  "/galaxies" \
  "201" \
  '{"name":"Milky Way","size":100000,"description":"The galaxy containing our solar system."}'

request \
  "CREATE STAR 1" \
  "POST" \
  "/stars" \
  "201" \
  '{"name":"Kepler-16A","size":648000,"description":"The larger star in a binary star system.","GalaxyId":1}'

request \
  "CREATE STAR 2" \
  "POST" \
  "/stars" \
  "201" \
  '{"name":"Kepler-16B","size":226000,"description":"The smaller star in a binary star system.","GalaxyId":1}'

request \
  "CREATE PLANET CONNECTED TO BOTH STARS" \
  "POST" \
  "/planets" \
  "201" \
  '{"name":"Kepler-16b","size":75300,"description":"A planet orbiting two stars.","starIds":[1,2]}'

pause_demo

section "READ OPERATIONS"

request \
  "READ GALAXY" \
  "GET" \
  "/galaxies/1" \
  "200"

request \
  "READ STAR" \
  "GET" \
  "/stars/1" \
  "200"

request \
  "READ PLANET AND ITS TWO STARS" \
  "GET" \
  "/planets/1" \
  "200"

pause_demo

section "UPDATE OPERATIONS"

request \
  "UPDATE GALAXY" \
  "PUT" \
  "/galaxies/1" \
  "200" \
  '{"name":"Milky Way","size":105700,"description":"The galaxy containing our solar system and billions of stars."}'

request \
  "UPDATE STAR" \
  "PUT" \
  "/stars/1" \
  "200" \
  '{"name":"Kepler-16A","size":650000,"description":"The larger primary star in the Kepler-16 binary system.","GalaxyId":1,"planetIds":[1]}'

request \
  "UPDATE PLANET" \
  "PUT" \
  "/planets/1" \
  "200" \
  '{"name":"Kepler-16b","size":75400,"description":"A circumbinary planet orbiting two stars.","starIds":[1,2]}'

pause_demo

section "DELETE OPERATIONS"

request \
  "DELETE PLANET" \
  "DELETE" \
  "/planets/1" \
  "200"

request \
  "DELETE STAR 1" \
  "DELETE" \
  "/stars/1" \
  "200"

request \
  "DELETE STAR 2" \
  "DELETE" \
  "/stars/2" \
  "200"

request \
  "DELETE GALAXY" \
  "DELETE" \
  "/galaxies/1" \
  "200"

pause_demo

section "FINAL VERIFICATION"

request \
  "VERIFY GALAXIES ARE EMPTY" \
  "GET" \
  "/galaxies" \
  "200"

request \
  "VERIFY STARS ARE EMPTY" \
  "GET" \
  "/stars" \
  "200"

request \
  "VERIFY PLANETS ARE EMPTY" \
  "GET" \
  "/planets" \
  "200"

section "DEMONSTRATION COMPLETE"

echo "All CRUD operations completed successfully for:"
echo "- Galaxies"
echo "- Stars"
echo "- Planets"
