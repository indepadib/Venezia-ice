import test from "node:test";
import assert from "node:assert/strict";
import {isCatalogAdmin} from "../server/catalog-auth.mjs";
const user={id:"verified-user",email:"admin@example.com",roles:[]};
test("role and exact allowlisted verified session are accepted",()=>{assert.equal(isCatalogAdmin({...user,roles:["venezia-admin"]}),true);assert.equal(isCatalogAdmin(user,"ADMIN@example.com"),true)});
test("anonymous, unrelated users and role lookalikes are denied",()=>{for(const candidate of [null,{email:user.email},{...user,email:"other@example.com"},{...user,email:"admin@example.com.evil"},{...user,roles:["venezia-admin-fake"]}])assert.equal(isCatalogAdmin(candidate,"admin@example.com"),false)});
test("empty configuration fails closed without role",()=>assert.equal(isCatalogAdmin(user),false));
