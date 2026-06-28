import { DEBUG_MODE, LOG_NAME } from "./constants";

export const debug = (msg: string, ...args: unknown[]) => (DEBUG_MODE ? console.log(LOG_NAME, msg, ...args) : null);
 