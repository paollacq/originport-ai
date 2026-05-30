// SPDX-License-Identifier: MIT
//
// OriginReceiptRegistry
// ─────────────────────────────────────────────────────────────────────────────
// A minimal ink! smart contract for OriginPort AI provenance receipts.
// Deployed on Portaldot. Uses POT as gas.
//
// What it stores on-chain:
//   - A SHA-256 hash of the original file content (content_hash)
//   - A SHA-256 hash of the receipt metadata JSON (metadata_hash)
//   - The receipt type enum
//   - The issuer's AccountId (wallet address)
//   - A block timestamp (created_at)
//
// What it does NOT store:
//   - The original file
//   - File metadata in plaintext
//   - Prompts or private context
//   - Any personally identifiable information
//
// Design principles:
//   - Minimal storage to minimize gas costs
//   - No admin or upgrade keys — fully decentralized
//   - Hash deduplication: same content hash cannot be registered twice
//   - All state changes emit events for off-chain indexing
//
// ─────────────────────────────────────────────────────────────────────────────

#![cfg_attr(not(feature = "std"), no_std, no_main)]

#[ink::contract]
mod origin_receipt_registry {
    use ink::prelude::string::{String, ToString};
    use ink::storage::Mapping;
    use scale::{Decode, Encode};

    // ─────────────────────────────────────────────────────────────────────────
    // Types
    // ─────────────────────────────────────────────────────────────────────────

    /// Classifies what kind of artifact a receipt covers.
    /// Matches the frontend ReceiptType enum.
    #[derive(Debug, Clone, PartialEq, Eq, Encode, Decode)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo, ink::storage::traits::StorageLayout))]
    pub enum ReceiptType {
        AiAssistedWork,
        HumanReviewedDelivery,
        AgentSession,
        DocumentProof,
        CodeOrReport,
    }

    impl ReceiptType {
        pub fn as_str(&self) -> &str {
            match self {
                Self::AiAssistedWork => "AI_ASSISTED_WORK",
                Self::HumanReviewedDelivery => "HUMAN_REVIEWED_DELIVERY",
                Self::AgentSession => "AGENT_SESSION",
                Self::DocumentProof => "DOCUMENT_PROOF",
                Self::CodeOrReport => "CODE_OR_REPORT",
            }
        }
    }

    /// An onchain provenance receipt.
    /// Stored in the main receipts mapping.
    #[derive(Debug, Clone, Encode, Decode)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo, ink::storage::traits::StorageLayout))]
    pub struct OriginReceipt {
        /// Auto-incremented receipt ID (1-indexed)
        pub id: u64,
        /// SHA-256 hash of the original file (0x-prefixed hex string)
        pub content_hash: String,
        /// SHA-256 hash of the canonical metadata JSON
        pub metadata_hash: String,
        /// Classifies the type of artifact
        pub receipt_type: ReceiptType,
        /// Wallet that registered the receipt (uses POT as gas)
        pub issuer: AccountId,
        /// Block timestamp at registration (milliseconds since epoch)
        pub created_at: Timestamp,
    }

    /// Errors returned by the contract.
    #[derive(Debug, PartialEq, Eq, Encode, Decode)]
    #[cfg_attr(feature = "std", derive(scale_info::TypeInfo))]
    pub enum Error {
        /// content_hash must not be empty
        EmptyContentHash,
        /// metadata_hash must not be empty
        EmptyMetadataHash,
        /// A receipt with this content_hash already exists
        DuplicateContentHash,
        /// Receipt not found by the given ID
        ReceiptNotFound,
        /// Receipt counter reached the maximum supported value
        ReceiptCountOverflow,
    }

    pub type Result<T> = core::result::Result<T, Error>;

    // ─────────────────────────────────────────────────────────────────────────
    // Events
    // ─────────────────────────────────────────────────────────────────────────

    /// Emitted when a new receipt is created.
    /// Off-chain indexers can use this to rebuild the full receipt list.
    #[ink(event)]
    pub struct OriginReceiptCreated {
        /// The new receipt ID
        #[ink(topic)]
        pub id: u64,
        /// Content hash of the registered artifact
        #[ink(topic)]
        pub content_hash: String,
        /// Metadata hash
        pub metadata_hash: String,
        /// Receipt type
        pub receipt_type_str: String,
        /// Wallet that created the receipt
        #[ink(topic)]
        pub issuer: AccountId,
        /// Block timestamp
        pub created_at: Timestamp,
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Storage
    // ─────────────────────────────────────────────────────────────────────────

    #[ink(storage)]
    pub struct OriginReceiptRegistry {
        /// Receipts indexed by ID
        receipts: Mapping<u64, OriginReceipt>,
        /// content_hash → receipt ID (prevents duplicate registration)
        hash_to_id: Mapping<String, u64>,
        /// Total number of receipts registered
        receipt_count: u64,
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Implementation
    // ─────────────────────────────────────────────────────────────────────────

    impl Default for OriginReceiptRegistry {
        fn default() -> Self {
            Self::new()
        }
    }

    impl OriginReceiptRegistry {
        /// Deploy the registry. No admin, no owner. Fully open.
        #[ink(constructor)]
        pub fn new() -> Self {
            Self {
                receipts: Mapping::default(),
                hash_to_id: Mapping::default(),
                receipt_count: 0,
            }
        }

        /// Register a new provenance receipt.
        ///
        /// Caller must provide:
        ///   - `content_hash`: SHA-256 of the file, 0x-prefixed hex
        ///   - `metadata_hash`: SHA-256 of the canonical metadata JSON
        ///   - `receipt_type`: artifact classification
        ///
        /// Gas: paid in POT by the caller.
        /// Returns the new receipt ID on success.
        ///
        /// Errors if content_hash or metadata_hash are empty,
        /// or if content_hash was already registered.
        #[ink(message)]
        pub fn create_receipt(
            &mut self,
            content_hash: String,
            metadata_hash: String,
            receipt_type: ReceiptType,
        ) -> Result<u64> {
            // Validate inputs
            if content_hash.is_empty() {
                return Err(Error::EmptyContentHash);
            }
            if metadata_hash.is_empty() {
                return Err(Error::EmptyMetadataHash);
            }

            // Prevent duplicate content hashes
            if self.hash_to_id.contains(&content_hash) {
                return Err(Error::DuplicateContentHash);
            }

            let caller = self.env().caller();
            let now = self.env().block_timestamp();

            // Increment counter (1-indexed IDs)
            self.receipt_count = self.receipt_count.checked_add(1).ok_or(Error::ReceiptCountOverflow)?;
            let id = self.receipt_count;

            let receipt = OriginReceipt {
                id,
                content_hash: content_hash.clone(),
                metadata_hash: metadata_hash.clone(),
                receipt_type: receipt_type.clone(),
                issuer: caller,
                created_at: now,
            };

            // Store
            self.receipts.insert(id, &receipt);
            self.hash_to_id.insert(&content_hash, &id);

            // Emit event for off-chain indexers
            self.env().emit_event(OriginReceiptCreated {
                id,
                content_hash,
                metadata_hash,
                receipt_type_str: receipt_type.as_str().to_string(),
                issuer: caller,
                created_at: now,
            });

            Ok(id)
        }

        /// Retrieve a receipt by ID.
        /// Returns None if the ID does not exist.
        #[ink(message)]
        pub fn get_receipt(&self, id: u64) -> Option<OriginReceipt> {
            self.receipts.get(id)
        }

        /// Verify a receipt by content hash.
        /// Returns the matching receipt if found, None otherwise.
        ///
        /// This is the primary verification path: the verifier computes
        /// SHA-256 of the file, then calls this function.
        #[ink(message)]
        pub fn verify_by_content_hash(&self, content_hash: String) -> Option<OriginReceipt> {
            let id = self.hash_to_id.get(&content_hash)?;
            self.receipts.get(id)
        }

        /// Verify a receipt by metadata hash.
        /// Scans all receipts — use sparingly on large registries.
        #[ink(message)]
        pub fn verify_by_metadata_hash(&self, metadata_hash: String) -> Option<u64> {
            for id in 1..=self.receipt_count {
                if let Some(receipt) = self.receipts.get(id) {
                    if receipt.metadata_hash == metadata_hash {
                        return Some(id);
                    }
                }
            }
            None
        }

        /// Total number of receipts registered on this contract.
        #[ink(message)]
        pub fn receipt_count(&self) -> u64 {
            self.receipt_count
        }

        /// Check if a content_hash has already been registered.
        #[ink(message)]
        pub fn is_hash_registered(&self, content_hash: String) -> bool {
            self.hash_to_id.contains(&content_hash)
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Tests
    // ─────────────────────────────────────────────────────────────────────────

    #[cfg(test)]
    mod tests {
        use super::*;

        fn mock_hash(n: u8) -> String {
            format!("0x{:064x}", n)
        }

        #[ink::test]
        fn create_receipt_works() {
            let mut contract = OriginReceiptRegistry::new();
            let ch = mock_hash(1);
            let mh = mock_hash(2);

            let result = contract.create_receipt(ch.clone(), mh.clone(), ReceiptType::AiAssistedWork);
            assert_eq!(result, Ok(1));
            assert_eq!(contract.receipt_count(), 1);

            let receipt = contract.get_receipt(1).unwrap();
            assert_eq!(receipt.id, 1);
            assert_eq!(receipt.content_hash, ch);
            assert_eq!(receipt.metadata_hash, mh);
        }

        #[ink::test]
        fn duplicate_hash_rejected() {
            let mut contract = OriginReceiptRegistry::new();
            let ch = mock_hash(1);
            let mh = mock_hash(2);

            contract.create_receipt(ch.clone(), mh.clone(), ReceiptType::DocumentProof).unwrap();
            let result = contract.create_receipt(ch, mh, ReceiptType::DocumentProof);
            assert_eq!(result, Err(Error::DuplicateContentHash));
        }

        #[ink::test]
        fn empty_hash_rejected() {
            let mut contract = OriginReceiptRegistry::new();
            let result = contract.create_receipt(String::new(), mock_hash(1), ReceiptType::DocumentProof);
            assert_eq!(result, Err(Error::EmptyContentHash));

            let result2 = contract.create_receipt(mock_hash(1), String::new(), ReceiptType::DocumentProof);
            assert_eq!(result2, Err(Error::EmptyMetadataHash));
        }

        #[ink::test]
        fn verify_by_content_hash_works() {
            let mut contract = OriginReceiptRegistry::new();
            let ch = mock_hash(42);
            let mh = mock_hash(43);

            contract.create_receipt(ch.clone(), mh, ReceiptType::AgentSession).unwrap();
            let found = contract.verify_by_content_hash(ch);
            assert!(found.is_some());

            let not_found = contract.verify_by_content_hash(mock_hash(99));
            assert!(not_found.is_none());
        }

        #[ink::test]
        fn multiple_receipts_work() {
            let mut contract = OriginReceiptRegistry::new();
            for i in 1u8..=5 {
                let result = contract.create_receipt(mock_hash(i), mock_hash(i + 100), ReceiptType::DocumentProof);
                assert_eq!(result, Ok(i as u64));
            }
            assert_eq!(contract.receipt_count(), 5);
        }
    }
}
