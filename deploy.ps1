# Pubblica la calcolatrice su PageDrop (URL pubblico)
$ErrorActionPreference = "Stop"
$nodeCandidates = @(
    "node",
    "$env:LOCALAPPDATA\Programs\cursor\resources\app\resources\helpers\node.exe"
)

$node = $null
foreach ($candidate in $nodeCandidates) {
    if (Get-Command $candidate -ErrorAction SilentlyContinue) {
        $node = (Get-Command $candidate).Source
        break
    }
    if (Test-Path $candidate) {
        $node = $candidate
        break
    }
}

if (-not $node) {
    Write-Error "Node.js non trovato. Installa Node o usa Cursor."
}

& $node (Join-Path $PSScriptRoot "deploy.mjs")
