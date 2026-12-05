# Domitra

An open-source laboratory for modeling, simulating and experimentally validating real-world physical systems.

[Explore the laboratory](https://sguzman.github.io/domitra/)

Domitra focuses on real-world physical and engineering systems, from computers and household equipment to vehicles and industrial machinery. Direct observation and measurement are preferred when possible, not prerequisites for a clearly labeled illustrative model. The initial thermal demo is deliberately synthetic; it establishes the workflow and is not a model of a specific household.

## Architecture
- Modelica: canonical physical equations and reusable components.
- OpenModelica: native simulation and reference results.
- Static HTML/CSS/JavaScript and SVG: accessible interactive presentation, no npm or backend.
- WebAssembly: self-hosted OpenModelica compiler, verified in the public browser laboratory.
- Nix: development shell; GitHub Actions: automated validation.

## Quick start
```sh
nix develop
node --test tests/*.test.mjs
node scripts/serve.mjs
```
Open http://localhost:8080/ . To validate the Modelica reference against the web demonstration, run `bash scripts/check-model.sh` with Docker available, or `DOMITRA_NATIVE=1 bash scripts/check-model.sh` with omc installed.

## Project structure
- `models/`: canonical Modelica sources
- `docs/`: static website and browser runtime
- `tests/`: numerical and catalog checks
- `scripts/`: local validation and serving
- `project/`: architecture, intake, privacy and handoff

GitHub Pages: select **GitHub Actions** in Settings > Pages > Build and deployment > Source. The Publish Domitra workflow tests and publishes docs/ plus canonical Modelica sources. Its deployment is independent of the native compiler job. If no run starts automatically after selecting the source, use Actions > Publish Domitra > Run workflow on main.

Never commit raw household photos, addresses, serial numbers, network identifiers, occupancy logs or identifiable layouts. See [privacy policy](project/PRIVACY.md).

[Desktop digital twin campaign](project/campaigns/B01-desktop.md) · [Current state](project/STATE.md) · [Model intake](project/INTAKE.md) · [Architecture](project/ARCHITECTURE.md)
