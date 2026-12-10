# Install Rasa Kit as a Claude Code skill + agents (Windows PowerShell)
$src  = $PSScriptRoot
$dest = Join-Path $HOME ".claude\skills\rasa-kit"
$ag   = Join-Path $HOME ".claude\agents"
New-Item -ItemType Directory -Force $dest, $ag | Out-Null
foreach ($p in "kit","fonts","vendor","brand","docs","agents","data","pages","dashboards","scripts") { Copy-Item (Join-Path $src $p) $dest -Recurse -Force }
foreach ($f in "index.html","studio.html","3d.html","components.html","knot.html","RULES.md","README.md","CHANGELOG.md","LICENSE","package.json") { Copy-Item (Join-Path $src $f) $dest -Force }
Copy-Item (Join-Path $src "skill\SKILL.md") (Join-Path $dest "SKILL.md") -Force
Copy-Item (Join-Path $src "agents\*.md") $ag -Force
Write-Host "Rasa Kit installed: $dest (+ agents rasa-kit-builder, rasa-kit-auditor)"
