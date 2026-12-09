# Prompt — motherboard / PCB for home hero (Recraft)

Use this in Recraft (or similar) to generate **static board artwork** that matches the Remotion `MotherboardHero` layout. Motion is wired in code; assets should stay flat and inked (ADR 0009: no blur, no gradients, no neon PCB).

## English (Recraft)

```
Flat technical illustration of a motherboard-style integration hub for a developer blog hero, vector SVG look, top-down 2D, no perspective, no 3D, no photorealism, no neon glow, no blur, no gradients.

Board: dark warm PCB (#141715) with subtle light grid, rounded corners, four corner screw heads in muted brass. Three vertical zones with thin muted borders: left EXPERIENCE (callers & ingress), center MULE RUNTIME (CloudHub chip), right SYSTEMS (targets & state).

Center: large rectangular IC / CloudHub chip with pin rows on all sides, flat black body, single small orange accent LED (#D94514 / brand orange), no reflections.

Left column: four horizontal connector cards (HTTP/API, Webhook, Queue/MQ, Scheduler). Right column: four destination cards (ERP, Database, AI/LLM, Legacy API). Copper-style traces with 45° elbows from each left card to chip pins and from chip pins to right cards. One dashed failure path on the bottom route.

Style: brand grammar of brunosouzas.com — flat shapes, one ink outline, white/neutral fills, one orange accent only on the active signal path and LED. Clean monospaced labels. Aspect ~960×440 landscape. Empty background outside the board.
```

## Portuguese (contexto)

Placa-mãe metafórica (hub Mule), não PCB fotorealista. Três zonas, chip CloudHub no centro, 4 rotas esquerda→direita. Entrega: ilustração estática; a animação (trilha, pino, bolinha, ✓ / retry) fica no Remotion.

## O que evitar

- Glow neon, circuit board stock photo, isometria 3D, glassmorphism
- Gradientes e blur (ADR 0009)
- Texto inventado além dos rótulos do hero
