$ErrorActionPreference = "Stop"
Write-Host "SLICKO Stage 10 preflight" -ForegroundColor Cyan

$node = node --version
Write-Host "Node: $node"
if ([version]($node.TrimStart("v")) -lt [version]"20.0") {
  throw "Node.js 20 or newer is required."
}

if (-not (Test-Path ".env")) {
  throw "backend/.env is missing. Create it locally; do not share it."
}

$envLines = Get-Content ".env"
$uriLine = $envLines | Where-Object { $_ -match "^MONGODB_TEST_URI=" } | Select-Object -First 1
if (-not $uriLine) {
  throw "MONGODB_TEST_URI is required for database integration tests."
}
$testUri = ($uriLine -replace "^MONGODB_TEST_URI=", "").Trim().Trim('"').Trim("'")
if ($testUri -notmatch "(?i)test") {
  throw "Safety stop: MONGODB_TEST_URI database name must contain 'test'. Use a disposable test database."
}

Write-Host "Installing backend dependencies if needed..."
if (-not (Test-Path "node_modules")) { npm ci }
Write-Host "Running backend Jest suite..."
$env:MONGODB_TEST_URI = $testUri
npm test -- --runInBand
if ($LASTEXITCODE -ne 0) { throw "Backend tests failed. Fix failures before proceeding." }

Write-Host "Backend test suite completed." -ForegroundColor Green
Write-Host "Next run mobile typecheck from the Mobile folder: npm run typecheck"
