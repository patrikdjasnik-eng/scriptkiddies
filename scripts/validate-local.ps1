[CmdletBinding()]
param(
    [switch]$SkipInstall
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

function Stop-Validation([string]$Message, [int]$Code = 1) {
    Write-Host "[FAIL] $Message" -ForegroundColor Red
    exit $Code
}

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location $repoRoot

Write-Host ""
Write-Host " RabbitHollow / Script Kiddies - LOCAL VALIDATION" -ForegroundColor Cyan
Write-Host " -----------------------------------------------" -ForegroundColor DarkGray
Write-Host "[INFO] Repository: $repoRoot"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Stop-Validation "Node.js was not found. Install the supported Node.js LTS release first."
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Stop-Validation "npm was not found. Repair the Node.js installation."
}

$nodeVersion = (& node --version).Trim()
$npmVersion = (& npm --version).Trim()
Write-Host "[INFO] Node.js: $nodeVersion"
Write-Host "[INFO] npm:     $npmVersion"

$nodeMajor = 0
if ($nodeVersion -notmatch '^v?(\d+)\.') {
    Stop-Validation "Unable to parse Node.js version: $nodeVersion"
}
$nodeMajor = [int]$Matches[1]
if ($nodeMajor -lt 20) {
    Stop-Validation "Node.js 20 or newer is required. Detected $nodeVersion"
}

if (-not (Test-Path (Join-Path $repoRoot 'package.json'))) {
    Stop-Validation "package.json is missing. Run this script from a valid repository checkout."
}

if (-not $SkipInstall) {
    Write-Host ""
    Write-Host "[1/2] Installing dependencies without changing lockfiles..." -ForegroundColor Yellow
    & npm install --no-package-lock --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) {
        Stop-Validation "Dependency installation failed (exit code $LASTEXITCODE)." $LASTEXITCODE
    }
} else {
    Write-Host "[INFO] Dependency installation skipped by -SkipInstall."
}

Write-Host ""
Write-Host "[2/2] Running the production build (TypeScript + Vite + asset budget)..." -ForegroundColor Yellow
& npm run build
if ($LASTEXITCODE -ne 0) {
    Stop-Validation "Production build failed (exit code $LASTEXITCODE)." $LASTEXITCODE
}

$distPath = Join-Path $repoRoot 'dist'
if (-not (Test-Path $distPath -PathType Container)) {
    Stop-Validation "Build command returned success, but dist/ was not created."
}

Write-Host ""
Write-Host "[SUCCESS] Local production validation passed." -ForegroundColor Green
Write-Host "[INFO] Output: $distPath"
Write-Host "[INFO] GitHub Actions was not used."
Write-Host ""
