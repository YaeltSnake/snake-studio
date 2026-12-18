# Kit del estudio para Claude Code

## Arranque
1. Descomprime, entra a la carpeta y crea el repositorio (ver abajo).
2. Abre Claude Code en la raíz y escribe `/contexto`.

## Comandos
Uso diario:

| Comando | Qué hace |
| --- | --- |
| `/juntas` + tu texto | Archiva la junta, separa las ideas por departamento, les da ID y crea los tickets |
| `/pendientes` | Críticos, estancados (+7 días) y bloqueados por dependencias |
| `/pulir` o `/pulir NAR-001` | Trabaja un ticket por rondas con su departamento. Sin ID toma el sugerido |
| `/aprobar` o `/aprobar NAR-001` | Revisa continuidad, aprueba e integra a canon. Sin ID toma el listo para aprobar |

De vez en cuando: `/contexto` (al abrir el repo), `/historia`, `/niveles`.
Rara vez: `/inspiracion`, `/avance` (etapas de las oficinas del mapa 3D).

## Estructura
- `01_oficina_principal/`: tu lugar de trabajo: `juntas/`, `libro_de_ideas.md`, `registro_decisiones.md`.
- `02` a `11`: un departamento por carpeta con `tickets/` y `entregas/`.
- `canon/`: lo aprobado. Los archivos iniciales vienen de la junta del 2026-12-18 y son preliminares.
- `mapa_3d/`: app de Node con el mapa 3D conectado al repo (`cd mapa_3d && npm start`; ver su `LEEME.md`).
- `.claude/skills/` y `.claude/commands/`: roles y comandos.

## Subirlo a GitHub (repositorio privado)
```
cd estudio
git init -b main
git add .
git commit -m "Kit inicial del estudio"
gh repo create estudio-juego --private --source=. --push
```
Sin la CLI `gh`: crea un repositorio privado vacío en github.com y ejecuta
`git remote add origin <url>` y `git push -u origin main`.
Claude Code te propone el mensaje de cada commit (por junta y por aprobación) y lo hace cuando lo apruebas, sin co-autor. El push lo haces tú cuando quieras.
