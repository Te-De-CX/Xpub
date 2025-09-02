'use client';

import { useState } from 'react';
import { BitcoinKeyGenerator, KeyGenerationResult, detectNetworkFromXpub } from '@/libs/bitcion'
import * as bitcoin from 'bitcoinjs-lib';

export default function Home() {
  const [name, setName] = useState('');
  const [xpub, setXpub] = useState('');
  const [results, setResults] = useState<KeyGenerationResult[]>([]);
  const [error, setError] = useState('');
  const [isTestnet, setIsTestnet] = useState(false);

  const handleGenerate = () => {
    setError('');
    setResults([]);

    if (!name.trim() || !xpub.trim()) {
      setError('Please enter both name and xpub key');
      return;
    }

    try {
      const detectedNetwork = detectNetworkFromXpub(xpub);
      const useTestnet = isTestnet || detectedNetwork !== bitcoin.networks.bitcoin;
      const network = useTestnet ? bitcoin.networks.testnet : bitcoin.networks.bitcoin;
      const generator = new BitcoinKeyGenerator(xpub, network);

      const newResults: KeyGenerationResult[] = [];
      for (let i = 0; i < 3; i++) {
        const result = generator.generateKeyFromName(name, i);
        newResults.push(result);
      }

      setResults(newResults);
    } catch (err) {
      setError(`Error generating keys: ${err instanceof Error ? err.message : 'Unknown error'}`);
      console.error('Key generation error:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
          Bitcoin Public Key Generator
        </h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your XPUB Key:
              </label>
              <input
                type="text"
                value={xpub}
                onChange={(e) => setXpub(e.target.value)}
                placeholder="Enter your xpub key (starts with xpub, ypub, zpub, or tpub)"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name:
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="testnet"
                checked={isTestnet}
                onChange={(e) => setIsTestnet(e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="testnet" className="ml-2 block text-sm text-gray-700">
                Use Testnet
              </label>
            </div>

            <button
              onClick={handleGenerate}
              disabled={!name.trim() || !xpub.trim()}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              Generate Public Key
            </button>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
        </div>

        {results.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Generated Keys</h2>
            <div className="space-y-4">
              {results.map((result, index) => (
                <div key={index} className="border border-gray-200 rounded-md p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Public Key:</span>
                      <p className="break-all text-xs font-mono bg-gray-100 p-2 rounded mt-1">
                        {result.publicKey}
                      </p>
                    </div>
                    <div>
                      <span className="font-medium">Address:</span>
                      <p className="break-all text-xs font-mono bg-gray-100 p-2 rounded mt-1">
                        {result.address}
                      </p>
                    </div>
                    <div>
                      <span className="font-medium">Derivation Path:</span>
                      <p className="font-mono">{result.derivationPath}</p>
                    </div>
                    <div>
                      <span className="font-medium">Index:</span>
                      <p>{result.index}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Wallet Recommendations</h2>
          <div className="space-y-2 text-sm text-gray-700">
            <p>To get your xpub key, you can use these wallets:</p>
            <ul className="list-disc list-inside ml-4 space-y-1">
              <li><strong>Ledger</strong> - Connect via Ledger Live</li>
              <li><strong>Trezor</strong> - Use Trezor Suite</li>
              <li><strong>Electrum</strong> - Desktop wallet with xpub export</li>
              <li><strong>BlueWallet</strong> - Mobile wallet</li>
              <li><strong>Exodus</strong> - Desktop/mobile wallet</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}