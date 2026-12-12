// Public entry point of the package (`@brunosouzas/signwright`): the
// illustration pieces, the node contract, the SVG renderer, pose and the cover
// spec helpers. No React here: the React renderer is the separate entry
// `@brunosouzas/signwright/react`, so a consumer without React can import
// this one.
export { SVG_TAGS, drawn, el, g, shadowed, type AttrValue, type Attrs, type Drawn, type SvgNode, type SvgTag } from "./node.ts";
export { toSvg } from "./render.ts";
export { pose, type Pose } from "./pose.ts";
export { COLOUR_TOKENS, DATA_COLOUR, MAX_ITEMS, paint, MAX_SIZE, checkParams, colour, isColourLiteral, type ParamSpec, type Problem, type Schema } from "./params.ts";
export { definePiece, type Piece } from "./piece.ts";
export * from "./library.ts";
export { EIP_ICONS, EIP_ICON_NAMES, EIP_ICON_HEIGHT, EIP_ICON_WIDTH, type EipIcon } from "./eip-icons.ts";
export { FORMATS, LANGUAGE, LINKEDIN_PHOTO_MARGIN, LINKEDIN_PHOTO_ZONES, SAFE_ID, backgroundNames, bannerRingCount, comparePaths, coverTree, diagramRings, validateCoverSpec, type CoverFormat, type CoverOptions, type CoverPiece, type CoverRings, type CoverSpec, type CustomNode, type LinkedinPhotoZone } from "./cover.ts";
export { FLOW_ICON_NAMES, FLOW_LAYOUTS, FLOW_STATES, type FlowIconName, type FlowLane, type FlowLayoutName, type FlowLink, type FlowNode, type FlowSpec, type FlowState } from "./flow/index.ts";
export { tokens, type Tokens } from "../../tokens/generated/tokens.ts";
export { EMOTE_KINDS, type EmoteKind, type EmoteParams } from "./emote.ts";
export { CAST_EXPRESSIONS, CAST_VIEWS, VISOR_FACINGS, type CastExpression, type CastView, type HeldSheet, type MiraParams, type VisorParams, type VisorFacing, type VisorHeldSheet, type DroneParams, type KiuParams, type SinalParams } from "./brand-cast.ts";
export { CAST_FACINGS, type CastFacing } from "./supporting-cast.ts";
export { BANK_OBJECT_NAMES, type BankObjectName, type BankObjectParams } from "./bank-objects.ts";
export { type SymbolParams } from "./symbol.ts";
export { BRAND_NOTATION_ICON_NAMES, type BrandNotationIconName, type BrandNotationIconParams } from "./brand-notation-icons.ts";
export { CATEGORY_ICON_NAMES, type CategoryIconName, type CategoryIconParams } from "./category-icon.ts";
export { type QuestionTokenParams } from "./question-token.ts";
export { STATE_SIGN_KINDS, type StateSignKind, type StateSignParams } from "./state-sign.ts";
