// [project]/lib/bitcoin.ts (or [project]/libs/bitcoin.ts)
import * as bitcoin from 'bitcoinjs-lib';
import * as crypto from 'crypto';
import { BIP32Factory } from 'bip32';
import * as ecc from 'tiny-secp256k1';
import { Buffer } from 'buffer';

export interface KeyGenerationResult {
  publicKey: string;
  address: string;
  derivationPath: string;
  index: number;
}

export class BitcoinKeyGenerator {
  private xpub: string;
  private network: bitcoin.Network;

  constructor(xpub: string, network: bitcoin.Network = bitcoin.networks.bitcoin) {
    this.xpub = xpub;
    this.network = network;
    if (!this.validateXpub(xpub)) {
      throw new Error('Invalid xPub key');
    }
  }

  generateKeyFromName(name: string, index: number = 0): KeyGenerationResult {
    try {
      const nameHash = this.hashNameToIndex(name);
      const derivationIndex = nameHash + index;
      const derivationPath = `m/0/${derivationIndex}`;

      const bip32 = BIP32Factory(ecc);
      const xpubNode = bip32.fromBase58(this.xpub, this.network);
      const child = xpubNode.derivePath(`0/${derivationIndex}`);

      const publicKeyBuffer = Buffer.from(child.publicKey);

      // Use p2wpkh for zpub (native SegWit) instead of p2pkh
      const payment = this.xpub.startsWith('zpub')
        ? bitcoin.payments.p2wpkh({
            pubkey: publicKeyBuffer,
            network: this.network,
          })
        : bitcoin.payments.p2pkh({
            pubkey: publicKeyBuffer,
            network: this.network,
          });

      const address = payment.address;
      if (!address) {
        throw new Error('Failed to generate address');
      }

      return {
        publicKey: publicKeyBuffer.toString('hex'),
        address,
        derivationPath,
        index: derivationIndex,
      };
    } catch (error) {
      throw new Error(`Failed to generate key: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private hashNameToIndex(name: string): number {
    const hash = crypto.createHash('sha256');
    hash.update(name.toLowerCase().trim());
    const hashBuffer = hash.digest();
    return hashBuffer.readUInt32BE(0) % 1000000;
  }

  validateXpub(xpub: string): boolean {
    const validPrefixes = ['xpub', 'tpub', 'ypub', 'zpub', 'upub', 'vpub'];
    if (!validPrefixes.some((prefix) => xpub.startsWith(prefix))) {
      return false;
    }
    try {
      const bip32 = BIP32Factory(ecc);
      bip32.fromBase58(xpub, this.network);
      return true;
    } catch {
      return false;
    }
  }
}

export function detectNetworkFromXpub(xpub: string): bitcoin.Network {
  if (xpub.startsWith('xpub') || xpub.startsWith('ypub') || xpub.startsWith('zpub')) {
    return bitcoin.networks.bitcoin;
  } else if (xpub.startsWith('tpub') || xpub.startsWith('upub') || xpub.startsWith('vpub')) {
    return bitcoin.networks.testnet;
  }
  return bitcoin.networks.bitcoin;
}