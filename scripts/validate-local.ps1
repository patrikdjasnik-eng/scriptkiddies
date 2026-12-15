[CmdletBinding()]
param(
    [switch]$SkipInstall,
    [string]$ReportPath
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'

function Invoke-ValidationCommand {
    param(
        [Parameter(Mandatory)][string]$Name,
        [Parameter(Mandatory)][string]$FilePath,
        [string[]]$Arguments = @()
    )

    $timer = [System.Diagnostics.Stopwatch]::StartNew()
    Write-Host "[RUN ] $FilePath $($Arguments -join ' ')" -ForegroundColor DarkGray
    try {
        $commandOutput = & $FilePath @Arguments 2>&1
        $code = $LASTEXITCODE
        $timer.Stop()
        $commandOutput | Out-Host

        $result = [pscustomobject]@{
            name = $Name
            command = "$FilePath $($Arguments -join ' ')"
            exitCode = $code
            durationSeconds = [math]::Round($timer.Elapsed.TotalSeconds, 2)
            status = if ($code -eq 0) { 'passed' } else { 'failed' }
        }

        if ($code -eq 0) { Write-Host "[PASS] $Name ($($result.durationSeconds)s)" -ForegroundColor Green }
        else { Write-Host "[FAIL] $Name (exit code $code)" -ForegroundColor Red }
        return $result
    } catch {
        $timer.Stop()
        Write-Host "[FAIL] $Name - $($_.Exception.Message)" -ForegroundColor Red
        return [pscustomobject]@{
            name = $Name
            command = "$FilePath $($Arguments -join ' ')"
            exitCode = -1
            durationSeconds = [math]::Round($timer.Elapsed.TotalSeconds, 2)
            status = 'error'
            error = $_.Exception.Message
        }
    }
}

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Set-Location $repoRoot

if ([string]::IsNullOrWhiteSpace($ReportPath)) {
    $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
    $ReportPath = Join-Path ([System.IO.Path]::GetTempPath()) "scriptkiddies-validation-$stamp.json"
}

$results = [System.Collections.Generic.List[object]]::new()
$warnings = [System.Collections.Generic.List[string]]::new()
$startedAt = (Get-Date).ToUniversalTime()
$exitCode = 0

Write-Host ''
Write-Host ' RabbitHollow / Script Kiddies - LOCAL CI' -ForegroundColor Magenta
Write-Host ' ----------------------------------------' -ForegroundColor DarkGray
Write-Host "[INFO] Repository: $repoRoot"

$node = Get-Command node -ErrorAction SilentlyContinue
$npm = Get-Command npm -ErrorAction SilentlyContinue
if (-not $node -or -not $npm) {
    Write-Host '[FAIL] Node.js and npm must both be available in PATH.' -ForegroundColor Red
    exit 2
}

$nodeVersion = (& node --version).Trim()
$npmVersion = (& npm --version).Trim()
if ($nodeVersion -notmatch '^v?(\d+)\.') {
    Write-Host "[FAIL] Cannot parse Node.js version: $nodeVersion" -ForegroundColor Red
    exit 2
}
$nodeMajor = [int]$Matches[1]

Write-Host "[INFO] Node.js: $nodeVersion"
Write-Host "[INFO] npm:     $npmVersion"

if ($nodeMajor -ne 22) {
    $warnings.Add("Repository CI is configured for Node.js 22; local runtime is $nodeVersion.")
    Write-Host '[WARN] CI uses Node.js 22. For the closest match, run this with Node.js 22.' -ForegroundColor Yellow
}

$packagePath = Join-Path $repoRoot 'package.json'
if (-not (Test-Path $packagePath)) {
    Write-Host '[FAIL] package.json was not found.' -ForegroundColor Red
    exit 2
}

$package = Get-Content -Raw -Path $packagePath | ConvertFrom-Json
if (-not $package.scripts.build) {
    Write-Host '[FAIL] package.json does not define scripts.build.' -ForegroundColor Red
    exit 2
}

$gitInfo = [ordered]@{
    branch = $null
    commit = $null
    workingTree = $null
}
if (Get-Command git -ErrorAction SilentlyContinue) {
    $gitInfo.branch = (& git branch --show-current 2>$null)
    $gitInfo.commit = (& git rev-parse HEAD 2>$null)
    $gitInfo.workingTree = (& git status --porcelain 2>$null) -join [Environment]::NewLine
    if ($gitInfo.workingTree) {
        $warnings.Add('Working tree is not clean. Validation covers local files that may differ from the PR commit.')
        Write-Host '[WARN] Working tree has uncommitted changes.' -ForegroundColor Yellow
    }
} else {
    $warnings.Add('Git is not installed; branch and commit identity could not be recorded.')
}

$hasLockfile = Test-Path (Join-Path $repoRoot 'package-lock.json')
if (-not $hasLockfile) {
    $warnings.Add('No package-lock.json exists. npm may resolve newer compatible dependency versions on future runs.')
    Write-Host '[WARN] package-lock.json is missing; dependency resolution is not fully reproducible.' -ForegroundColor Yellow
}

if (-not $SkipInstall) {
    Write-Host ''
    Write-Host '==> Install dependencies' -ForegroundColor Cyan
    $install = Invoke-ValidationCommand -Name 'Install dependencies' -FilePath 'npm' -Arguments @('install', '--no-package-lock', '--no-audit', '--no-fund')
    $results.Add($install)
    if ($install.exitCode -ne 0) { $exitCode = 1 }
} else {
    Write-Host '[INFO] Dependency installation skipped by -SkipInstall.'
    if (-not (Test-Path (Join-Path $repoRoot 'node_modules'))) {
        $warnings.Add('-SkipInstall was used but node_modules is missing; the build is expected to fail.')
    }
}

if ($exitCode -eq 0) {
    Write-Host ''
    Write-Host '==> Deterministic lab engine regression tests' -ForegroundColor Cyan
    $tests = Invoke-ValidationCommand -Name 'Lab engine regression tests' -FilePath 'npm' -Arguments @('run', 'test:lab')
    $results.Add($tests)

    if ($tests.exitCode -ne 0) {
        $exitCode = 1
    }
}

if ($exitCode -eq 0) {
    Write-Host ''
    Write-Host '==> Production build (TypeScript + Vite + asset budget)' -ForegroundColor Cyan
    $build = Invoke-ValidationCommand -Name 'Production build' -FilePath 'npm' -Arguments @('run', 'build')
    $results.Add($build)

    if ($build.exitCode -ne 0) {
        $exitCode = 1
    } elseif (-not (Test-Path (Join-Path $repoRoot 'dist') -PathType Container)) {
        $warnings.Add('Build command succeeded but dist/ was not found.')
        Write-Host '[FAIL] dist/ was not generated.' -ForegroundColor Red
        $exitCode = 1
    }
}

$finishedAt = (Get-Date).ToUniversalTime()
$report = [ordered]@{
    project = $package.name
    version = $package.version
    startedAtUtc = $startedAt.ToString('o')
    finishedAtUtc = $finishedAt.ToString('o')
    durationSeconds = [math]::Round(($finishedAt - $startedAt).TotalSeconds, 2)
    result = if ($exitCode -eq 0) { 'passed' } else { 'failed' }
    runtime = [ordered]@{ node = $nodeVersion; npm = $npmVersion }
    git = $gitInfo
    lockfilePresent = $hasLockfile
    installSkipped = [bool]$SkipInstall
    commands = @($results)
    warnings = @($warnings)
}

try {
    $reportDirectory = Split-Path -Parent $ReportPath
    if ($reportDirectory -and -not (Test-Path $reportDirectory)) {
        New-Item -ItemType Directory -Path $reportDirectory -Force | Out-Null
    }
    $report | ConvertTo-Json -Depth 8 | Set-Content -Path $ReportPath -Encoding utf8
    Write-Host "[INFO] Validation report: $ReportPath" -ForegroundColor DarkGray
} catch {
    Write-Host "[WARN] Could not write validation report: $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host ''
if ($exitCode -eq 0) {
    Write-Host '[SUCCESS] Local CI passed.' -ForegroundColor Green
    Write-Host '[INFO] This is a local validation result, not a GitHub-hosted status check.' -ForegroundColor DarkGray
} else {
    Write-Host '[FAILED] Local CI failed. Do not merge until the failure is investigated.' -ForegroundColor Red
}

if ($warnings.Count -gt 0) {
    Write-Host ''
    Write-Host 'Warnings:' -ForegroundColor Yellow
    foreach ($warning in $warnings) { Write-Host " - $warning" -ForegroundColor Yellow }
}

exit $exitCode
