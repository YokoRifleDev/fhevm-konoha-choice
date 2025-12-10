"use client";

import { useMemo, useState } from "react";
import { useFhevm } from "@fhevm-sdk";
import { AnimatePresence, motion } from "framer-motion";
import ClipLoader from "react-spinners/ClipLoader";
import { useAccount } from "wagmi";
import { RainbowKitCustomConnectButton } from "~~/components/helper/RainbowKitCustomConnectButton";
import { useFHEKonohaChoiceWagmi } from "~~/hooks/useFHEKonohaChoiceWagmi";

const CHARACTERS = [
  { id: 1, name: "Naruto Uzumaki", image: "/naruto.jpg" },
  { id: 2, name: "Sasuke Uchiha", image: "/sasuke.jpg" },
  { id: 3, name: "Minato Uzumaki", image: "/minato.jpg" },
  { id: 4, name: "Itachi Uchiha", image: "/itachi.jpg" },
];

export const FHEKonohaChoice = () => {
  const { isConnected, chain } = useAccount();
  const chainId = chain?.id;
  const provider = useMemo(() => (typeof window !== "undefined" ? (window as any).ethereum : undefined), []);

  const initialMockChains = {
    11155111: `https://eth-sepolia.g.alchemy.com/v2/${process.env.NEXT_PUBLIC_ALCHEMY_API_KEY}`,
  };

  const { instance: fhevmInstance } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  const konoha = useFHEKonohaChoiceWagmi({
    instance: fhevmInstance,
    initialMockChains,
  });

  const [flareStates, setFlareStates] = useState(CHARACTERS.map(() => false));

  async function handleVote(index: number, id: number) {
    await konoha.vote(id);
  }

  function getCharacterName(id: number) {
    const found = CHARACTERS.find(c => c.id === id);
    return found?.name ?? "Unknown";
  }

  if (!isConnected) {
    return (
      <div className="w-full min-h-[calc(100vh-60px)] flex items-center justify-center p-8 text-gray-100">
        <div className="bg-[#111] border shadow-xl rounded-xl p-10 center">
          <div className="text-4xl ml-25 mb-4">⚠️</div>
          <h2 className="text-2xl font-bold mb-3">Wallet not connected</h2>
          <p className="text-gray-400 mb-6">Please connect your wallet to vote.</p>
          <div className="ml-15">
            <RainbowKitCustomConnectButton />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="
        w-full
        min-h-[calc(100vh-52px)]
        text-gray-100
      "
    >
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {konoha.isProcessing && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
            <ClipLoader color="#FF8C00" size={40} />
          </div>
        )}

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">🍃 FHE Konoha Choice</h1>
          <p className="text-gray-400">Vote privately for your favorite Naruto character!</p>
        </div>

        <div className="bg-[#111] p-6 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold text-gray-100 mb-4 border-b border-gray-700 pb-2">🗳️ Voting Panel</h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {CHARACTERS.map((c, i) => (
              <motion.button
                key={c.id}
                disabled={!konoha.canVote || konoha.isProcessing}
                onClick={() => handleVote(i, c.id)}
                whileHover={{
                  scale: 1.08,
                  boxShadow: "0 0 25px rgba(255, 140, 0, 0.8)",
                }}
                whileTap={{ scale: 0.95 }}
                className="relative flex flex-col items-center justify-center p-4 rounded-xl
                    bg-[#FF8C00] text-white font-semibold shadow-md
                    transition-all duration-200 cursor-pointer
                    disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <motion.img
                  src={c.image}
                  alt={c.name}
                  className="w-28 h-28 object-cover rounded-full border-4 border-white shadow-md mb-2"
                  animate={{
                    boxShadow: [
                      "0 0 0px rgba(255,255,255,0)",
                      "0 0 20px rgba(255,140,0,0.7)",
                      "0 0 0px rgba(255,255,255,0)",
                    ],
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 2.5,
                    ease: "easeInOut",
                  }}
                />

                <AnimatePresence>
                  {flareStates[i] && (
                    <motion.div
                      initial={{ opacity: 1, scale: 0 }}
                      animate={{ opacity: 0, scale: 2 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className="absolute inset-0 rounded-xl bg-orange-500 blur-xl"
                      style={{ zIndex: -1 }}
                    />
                  )}
                </AnimatePresence>

                <span className="text-lg font-bold">{c.name}</span>
              </motion.button>
            ))}
          </div>

          {konoha.hasVoted && (
            <div className="text-center text-lg font-medium text-green-400 mt-4">✅ You have already voted!</div>
          )}
        </div>

        <div className="bg-[#111] p-6 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold text-gray-100 mb-4 border-b border-gray-700 pb-2">🔐 My Encrypted Vote</h3>

          {printProperty("Vote Handle", konoha.handle ?? "No handle yet")}
          {printProperty("Decrypted Value", konoha.isDecrypted ? String(konoha.clear) : "Not decrypted yet")}
          {printProperty(
            "Voted Character",
            konoha.isDecrypted ? getCharacterName(Number(konoha.clear)) : "Not decrypted yet",
          )}

          <button
            disabled={!konoha.canDecrypt}
            onClick={konoha.decryptMyVote}
            className={`inline-flex items-center justify-center px-6 py-3 rounded-lg mt-4 font-semibold shadow-md
            ${
              konoha.isDecrypted
                ? "bg-[#8E4A03] text-white hover:bg-[#7A3F02]"
                : "bg-black text-white hover:bg-gray-800"
            }
            transition-transform duration-200 hover:scale-105
            disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {konoha.canDecrypt
              ? "🔓 Decrypt My Vote"
              : konoha.isDecrypting
                ? "⏳ Decrypting..."
                : "❌ Nothing to decrypt"}
          </button>
        </div>

        {konoha.message && (
          <div className="bg-[#111] p-6 rounded-2xl shadow-xl">
            <h3 className="text-xl font-bold text-gray-100 mb-4 border-b border-gray-700 pb-2">💬 Message</h3>
            <div className="border bg-black border-gray-700 p-4 rounded-md">
              <p className="text-gray-300">{konoha.message}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function printProperty(name: string, value: unknown) {
  let val =
    typeof value === "boolean"
      ? value
        ? "✓ true"
        : "✗ false"
      : typeof value === "string" || typeof value === "number"
        ? String(value)
        : JSON.stringify(value ?? "undefined");

  return (
    <div className="flex justify-between items-center py-2 px-3 bg-black border border-gray-700 rounded-md mb-2">
      <span className="font-medium text-gray-100">{name}</span>
      <span
        className={`font-mono text-sm px-2 py-1 rounded ${
          val.includes("true")
            ? "text-green-300 bg-green-900/30"
            : val.includes("false")
              ? "text-red-300 bg-red-900/30"
              : "text-gray-200 bg-gray-700/30"
        }`}
      >
        {val}
      </span>
    </div>
  );
}
