export type State = "on" | "off" | "gone";
export type Kind = "turnOff" | "turnOn" | "disconnect" | "reconnect";
export interface Rect { x: number; y: number; w: number; h: number }
export interface Screen { id: string; name: string; builtin: boolean; brightness: number; state: State; bounds: Rect }
export interface Look { closed: number; shown: number; brightness: number }
export interface Preview { kind: Kind | "brightness" | "quit"; aimed: boolean; value?: number }
export type Desk = readonly Screen[];
export const MIN: number;
export const DESK: Desk;
export const YOU: string;
export const QUIT_LINE: string;
export function buttons(s: Pick<Screen, "builtin" | "state">): Kind[];
export function canTurnOff(desk: Desk, id: string): boolean;
export function act(desk: Desk, id: string, kind: Kind): Desk;
export function toggleAll(desk: Desk, keep: string): Desk;
export function quit(desk: Desk): Desk;
export function setBrightness(desk: Desk, id: string, value: number): Desk;
export function windows(desk: Desk): Record<string, string[]>;
export function summary(desk: Desk): string;
export function iconLabel(desk: Desk): string;
export function line(desk: Desk, id: string, kind: Kind): string;
export function brightnessLine(name: string, value: number): string;
export function offLine(desk: Desk, id: string): string;
export function mapLabel(desk: Desk): string;
export function bannerLine(names: string[]): string;
export const BANNER: { seconds: number; afterPointerLeaves: number };
export function bannerNamed(showing: string[], justOff: string[], stillOff: string[]): string[];
export function bannerHidesAt(shownAt: number, pointerLeftAt: number | null): number;
export function offNames(desk: Desk): string[];
export function turnOn(desk: Desk, ids: string[]): Desk;
export const MAP_W: number, FLOOR: number, MAP_H: number;
export function stack(desk: Desk): (Rect & { stand: number; u: number })[];
export function look(s: Pick<Screen, "state" | "brightness">, preview: Preview | null): Look;
