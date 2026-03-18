import crypto from "crypto";

const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");

const publicKeyPem = publicKey.export({
    type: "spki",
    format: "pem"
});

const privateKeyPem = privateKey.export({
    type: "pkcs8",
    format: "pem"
});

console.log("PUBLIC KEY:\n", publicKeyPem);
console.log("PRIVATE KEY:\n", privateKeyPem);