// Board geometry (960 x 500 units): the layers Ingress | Application | Systems,
// Messaging under them only when the story needs it, and the status band.

export type Box = { x: number; y: number; w: number; h: number };

export const BOARD = { w: 960, h: 500 } as const;

export type BoardLayers = {
  showMessaging: boolean;
  ingress: Box;
  application: Box;
  systems: Box;
  messaging: Box | null;
  statusY: number;
};

const STATUS_Y = 418;

/**
 * Place the layers. Without messaging, the three top layers grow into its band,
 * so the application and its pattern get the extra height.
 */
export function boardLayers(showMessaging: boolean): BoardLayers {
  const top = 44;
  const gap = 14;
  const colH = showMessaging ? 250 : 358;
  return {
    showMessaging,
    ingress: { x: 36, y: top, w: 118, h: colH },
    application: { x: 168, y: top, w: 624, h: colH },
    systems: { x: 806, y: top, w: 118, h: colH },
    messaging: showMessaging ? { x: 36, y: top + colH + gap, w: 888, h: 96 } : null,
    statusY: STATUS_Y,
  };
}

/** Inner frame of the one application in the Application layer. */
export function appFrame(layer: Box): Box {
  const padX = 12;
  const padTop = 28;
  const padBottom = 10;
  return { x: layer.x + padX, y: layer.y + padTop, w: layer.w - padX * 2, h: layer.h - padTop - padBottom };
}
