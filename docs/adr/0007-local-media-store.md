# ADR 0007 – Local media library before cloud and database

Status: accepted for v0.5.0-alpha.1 (local prototype only).

A persistent file-backed media store is implemented before PostgreSQL and authentication to validate the media workflow without new services. Asset bytes and metadata are separated. Content hashes identify optimized binary content; identical bytes reuse the same record. Mutations are serialized within one process, with staging directories and atomic renames for individual records. This is not a distributed or transactional storage design.

The `MediaStore` interface separates API logic from local persistence. A future adapter may store binary content in S3-compatible object storage and metadata in a tenant-scoped PostgreSQL repository. No such adapter is implemented now. The future model requires authorization on each operation, private objects, signed URLs, quotas, full image decoding and secure processing, lifecycle management, and consistency between metadata and storage.

For this milestone, inserting media copies an optimized data URL into the existing document rather than adding a live reference. This preserves existing validation, renderer, JSON portability and static ZIP exports. The tradeoffs are duplication inside drafts, no live updates on library edit, and the existing document size limit. A later migration should use immutable asset identifiers with an export resolver and persistent project documents. No public deployment of the alpha API.
