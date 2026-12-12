export function normalizeBinary(value,width){const s=String(value).trim();if(!/^[01]+$/.test(s))throw new Error('Enter a binary value using only 0 and 1.');if(s.length>width)throw new Error(`Value is longer than the selected ${width}-bit width.`);return s.padStart(width,'0')}
export function fromDecimal(value,width){const n=Number(value);if(!Number.isSafeInteger(n)||n<0||n>=2**width)throw new Error(`Enter an integer from 0 to ${(2**width)-1}.`);return n.toString(2).padStart(width,'0')}
export function toDecimal(binary){return parseInt(binary,2)}
export function randomBinary(width){return Array.from({length:width},()=>Math.random()<.5?'0':'1').join('')}
