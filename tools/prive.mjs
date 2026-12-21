// Chiffre / déchiffre les données privées d'Ayoub (planning + fiches perso).
// Usage : RS1_PASS='mot-de-passe' node tools/prive.mjs encrypt   (prive/prive.json -> data/prive.enc)
//         RS1_PASS='mot-de-passe' node tools/prive.mjs decrypt   (data/prive.enc -> prive/prive.json)
// Le dossier prive/ n'est jamais envoyé sur GitHub (.gitignore).
import {readFileSync, writeFileSync, existsSync, mkdirSync} from "node:fs";
const {subtle} = globalThis.crypto, ITER = 600000;
const b64 = u => Buffer.from(u).toString("base64"), ub = s => new Uint8Array(Buffer.from(s, "base64"));
const pass = process.env.RS1_PASS; if (!pass) { console.error("RS1_PASS manquant"); process.exit(1); }
const key = async salt => subtle.deriveKey({name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256"},
  await subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]), {name: "AES-GCM", length: 256}, false, ["encrypt", "decrypt"]);
const mode = process.argv[2];
if (mode === "encrypt") {
  const old = existsSync("data/prive.enc") ? JSON.parse(readFileSync("data/prive.enc", "utf8")) : null;
  const salt = old ? ub(old.salt) : crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await subtle.encrypt({name: "AES-GCM", iv}, await key(salt), new TextEncoder().encode(readFileSync("prive/prive.json", "utf8")));
  writeFileSync("data/prive.enc", JSON.stringify({v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct))}));
  console.log("data/prive.enc écrit");
} else if (mode === "decrypt") {
  const e = JSON.parse(readFileSync("data/prive.enc", "utf8"));
  const pt = await subtle.decrypt({name: "AES-GCM", iv: ub(e.iv)}, await key(ub(e.salt)), ub(e.ct));
  mkdirSync("prive", {recursive: true}); writeFileSync("prive/prive.json", new TextDecoder().decode(pt)); console.log("prive/prive.json écrit");
} else console.error("encrypt ou decrypt");
