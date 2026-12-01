import type {Claims} from "../domain/security.js";
declare global{namespace Express{interface Request{auth?:Claims}}}
export {};