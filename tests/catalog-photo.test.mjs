import test from "node:test";
import assert from "node:assert/strict";
import {preparePhoto} from "../server/catalog-photo.mjs";
// Tiny valid lossless WebP fixture.
const data="data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==";
test("reject invalid photo inputs",()=>{for(const value of ["https://example.com/x.webp","data:image/png;base64,AAAA","data:image/webp;base64,AAAA","data:image/webp;base64,"+"A".repeat(600040)])assert.throws(()=>preparePhoto(value))});
test("content addressed WebP path, deterministic and safe",()=>{const p=preparePhoto(data);assert.match(p.path,/^Menu-Maarif\/Images\/uploads\/[a-f0-9]{64}\.webp$/);assert.deepEqual(p,preparePhoto(data));assert.equal(p.base64,data.slice(23))});
