// // verify-zpub.js
// const { BIP32Factory } = require('bip32');
// const ecc = require('tiny-secp256k1');
// const bitcoin = require('bitcoinjs-lib');

// const xpub = 'zpub6ne5jHBFKgPPBAY6khYBTZRboNkVggHQCb3dspYkHug77Xvo24cruhDLSBvBwXWmcBvRcseQU2yVvKo356PkVDNL4wVURcFwNPMxM7GPw8U';
// const bip32 = BIP32Factory(ecc);
// try {
//   bip32.fromBase58(xpub, bitcoin.networks.bitcoin);
//   console.log('Valid zpub');
// } catch (e) {
//   console.error('Invalid zpub:', e.message);
// }