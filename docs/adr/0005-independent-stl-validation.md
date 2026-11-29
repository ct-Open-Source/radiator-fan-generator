# ADR-0005: Validate the serialized STL with an independent implementation

Status: accepted · Date: 2026-11-29

## Decision

After writing binary STL bytes, `validateBinaryStl` re-parses them and shares no code with the kernel or writer. It welds vertices on a 1e-4 mm grid, classifies each undirected edge (open, non-manifold, inconsistent winding, correct), computes volume/area/bbox and counts connected components. Parts with problems or ≠ 1 component block export (calibration parts are omitted with a warning). Defect-injection tests prove the validator detects deleted triangles, flipped winding and truncation.

## Consequences

Catches float32 quantization or writer defects the kernel cannot see. It is **not** a substitute for a slicer or a second external validator (ROADMAP).
