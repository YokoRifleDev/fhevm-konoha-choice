// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title FHEKonohaChoice
 * @dev Users can vote once for their favorite Naruto character (1–4) using FHE.
 *      Votes remain fully private — only the voter can decrypt theirs.
 */
contract FHEKonohaChoice is ZamaEthereumConfig {
    // Encrypted vote per user
    mapping(address => euint32) private _userVotes;

    // Simple flag to mark if a user has voted
    mapping(address => bool) private _hasVotedFlag;

    /**
     * @notice Cast a vote for your favorite Naruto character (1–4).
     * @param choiceEncrypted The encrypted vote
     * @param proof Zero-knowledge proof for encrypted input.
     */
    function vote(externalEuint32 choiceEncrypted, bytes calldata proof) external {
        require(!_hasVotedFlag[msg.sender], "Already voted");

        euint32 choice = FHE.fromExternal(choiceEncrypted, proof);
        _userVotes[msg.sender] = choice;
        _hasVotedFlag[msg.sender] = true;

        // Allow the user and contract to decrypt this vote
        FHE.allow(_userVotes[msg.sender], msg.sender);
        FHE.allowThis(_userVotes[msg.sender]);
    }

    /**
     * @notice Check if a user has already voted.
     */
    function hasVoted(address user) external view returns (bool) {
        return _hasVotedFlag[user];
    }

    /**
     * @notice Get encrypted vote of a user.
     */
    function getVote(address user) external view returns (euint32) {
        return _userVotes[user];
    }
}
