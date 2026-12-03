export type CorrectiveStatus="open"|"response_submitted"|"verified"|"rework_required"|"closed";
export function canSubmitSupplierResponse(status:CorrectiveStatus){return status==="open"||status==="rework_required";}
export function canReviewSupplierResponse(status:CorrectiveStatus,next:"verified"|"rework_required"){return status==="response_submitted"&&(next==="verified"||next==="rework_required");}
export function isValidContainment(input:{summary:string;actions:string[];evidenceReferences:string[]}){return input.summary.trim().length>=20&&input.actions.length>=1&&input.actions.length<=12&&input.actions.every(x=>x.trim().length>=8)&&input.evidenceReferences.length<=20&&input.evidenceReferences.every(x=>/^(vault|s3|gs):\/\/[A-Za-z0-9._\-/]+$/.test(x)&&!x.includes(".."));}
