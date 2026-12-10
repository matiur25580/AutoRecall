import {describe,expect,it} from "vitest";import {canChangeMemberStatus,isAllowedPartnerTransition,isValidCatalogCode,isValidModelYear} from "./routes/operations.js";
describe("AutoRecall M2 network invariants",()=>{
 it("validates organization catalogue references",()=>{expect(isValidCatalogCode("AST-X-2026")).toBe(true);expect(isValidCatalogCode("A")).toBe(false);expect(isValidCatalogCode("bad code")).toBe(false);});
 it("accepts plausible model year values and rejects invalid years",()=>{expect(isValidModelYear(2026)).toBe(true);expect(isValidModelYear(1899)).toBe(false);expect(isValidModelYear(2101)).toBe(false);expect(isValidModelYear(2026.5)).toBe(false);});
 it("guards service partner lifecycle and terminal closure",()=>{expect(isAllowedPartnerTransition("active","suspended")).toBe(true);expect(isAllowedPartnerTransition("suspended","active")).toBe(true);expect(isAllowedPartnerTransition("closed","active")).toBe(false);});
});
describe("organization member account lifecycle",()=>{
 it("allows an owner to change another non-owner member status",()=>{expect(canChangeMemberStatus("owner-id","member-id","admin")).toBe(true);expect(canChangeMemberStatus("owner-id","member-id","viewer")).toBe(true);});
 it("prevents self-lockout and owner deactivation",()=>{expect(canChangeMemberStatus("owner-id","owner-id","owner")).toBe(false);expect(canChangeMemberStatus("owner-id","other-owner-id","owner")).toBe(false);});
});
