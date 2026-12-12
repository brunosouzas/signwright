# Symbol studio (SW-415), exploration

Closed on 2026-12-12 by [ADR 0021](../../adr/0021-marks-in-two-forms.md). The contract for the build is [piece-sheet.md](piece-sheet.md), drawn in `piece-sheet.html` (written by `build_sheet.py`).

Nothing here ships. It closes the exception of [ADR 0017](../../adr/0017-colour-roles-orange-is-a-state.md): the marks and the cast still use orange, which now means blocked.

- `studio-board.html`: today's marks and three directions (A the moon says whose it is, B the letter is a trace, C the mark is a board part), each in light and dark, at 16 and 32 px, in the round crop and with the tenavu signs; then three character families as quick sketches. Written by `build.py`.
- `briefing-personagens.md`: the brief the owner takes to other models and to Recraft for the video characters.

Characters in use on 2026-12-12: of the 170 image specs in `brunosouzas-content`, 7 use a robot or a hub with a face and 1 shows the cast (the design-system project page).

- `studio-board-r2.html` (written by `build2.py`): A and C as one system, the connectors, the metro colours for stackledger and the eyes-only characters. `measure.py` gives the distance of each colour to the state colours, with colour-blind simulation. `critique-2026-12-12.md` records round 1.
- `briefing-simbolos.md`, `simbolos-1-marcas.png` and `simbolos-2-cor.png`: the round 2 brief for outside opinions on the marks and stackledger's colour, without our verdicts or measures (pages written by `build_brief.py`).
- `studio-board-r4.png`: the moon as the end of the letter's line, against the drawing of round 3, after the owner's session with Recraft. `critique-2026-12-12-r4.md` records round 4.
- `studio-board-r3.html` (written by `build3.py`): the fixes the outside reviews asked for: a longer memory stick, the moon in the tenavu and stackledger parts, and a three-line log sign. `measure-ciede2000.py` repeats the reviewer's colour distances, tritanopia included. `critique-2026-12-12-r2.md` records round 2.
