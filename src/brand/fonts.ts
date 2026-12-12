// IBM Plex Sans and IBM Plex Mono for the animations (ADR 0008, ADR 0022), loaded
// through @remotion/google-fonts and composed with the font.sans and font.mono
// token stacks, so a scene frame and a written SVG set the same type. Both take
// 400 and 700: the faces the pieces draw. The loader registers each family under
// the name the tokens use, so a piece's words need no change in a video frame.
//
// What can go wrong: the loader fetches from fonts.googleapis.com and
// fonts.gstatic.com and holds each frame (delayRender) until the families load,
// so an offline render fails with a timeout instead of falling back. Never
// import this file from tests or scripts: they must not need the network
// (test/brand/fonts.test.ts reads it as text).
import { loadFont as loadSans } from "@remotion/google-fonts/IBMPlexSans";
import { loadFont as loadMono } from "@remotion/google-fonts/IBMPlexMono";
import { tokens } from "../../tokens/generated/tokens";

const subsets: ("latin" | "latin-ext")[] = ["latin", "latin-ext"];
const loadedSans = loadSans("normal", { weights: ["400", "700"], subsets });
const loadedMono = loadMono("normal", { weights: ["400", "700"], subsets });

export const sans = `${loadedSans.fontFamily}, ${tokens.font.sans}`;
export const mono = `${loadedMono.fontFamily}, ${tokens.font.mono}`;
