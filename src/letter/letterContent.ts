// PASTE YOUR LETTER into letterContent.txt (same folder). No escaping needed.
import raw from './letterContent.txt?raw'
export const letter = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim()
