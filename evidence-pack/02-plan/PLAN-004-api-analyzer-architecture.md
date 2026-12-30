# PLAN-004 — Deterministic API analyzer architecture

Stage 2 — Plan. FR-API-001 active by D-053; **formal JSON schema validation FR-API-002 remains deferred**, explicitly reaffirmed by human during PLAN-004 despite the prompt's “previously approved” wording. No schema endpoint or feature quietly added. ADR-002/005, BR-019/021, R-005/008/025; PLAN-002 evidence.comparison and EP-C01/E03/E04 are source of truth. No implementation/outbound API/AI call.

## Pure comparison service

Input C01: expectedEvidenceId,actualEvidenceId distinct owned live same-case api_response text, optional configVersion fixed strict-json-v1 only. Current case revision and current actor enforced before read/parse; no client-owned contentChecksum/counter/status. Parse outside transaction then transaction rechecks evidence versions/checksums/live parent/revision, unique duplicate inputs/config, inserts bounded api_comparison artifact and updates case counts/context/invalidation atomically. Existing identical artifact409 safe existingResourceId; parsing/write failure creates no accessible orphan. Deleting input invalidates/purges derived artifact and dependent run/check content, not just raw evidence.

Pipeline: bounded text -> duplicate-aware lexical/syntactic parse -> numeric policy -> typed bounded node tree -> deterministic walk -> bounded diff -> safe artifact. JSON.parse alone loses duplicate keys and precision before validation; must validate raw tokens first. Proposed small bounded JSON parser/token walker with tests under current no-dependency default, not regex-only parser or eval. If correctness cannot be established, stop analyzer implementation and request a vetted parser dependency approval; never knowingly use lossy parsing. Prototype/parser runtime code is not created now.

## strict-json-v1 semantics and numeric detail

| Input relationship | Result |
| --- | --- |
| Objects | Key set comparison, codepoint lexical key order; key order irrelevant |
| Missing expected key in actual | missing at child JSON pointer |
| Additional actual key | unexpected at child pointer |
| Different types | type at node, no recursive coercion; null distinct from absent/object/array |
| Same scalar strings/booleans/null | Exact decoded string/boolean/null equality, no Unicode normalization |
| Different scalar | value; do not store copied sensitive actual/expected values |
| Arrays | Order significant; compare matching indexes then missing/unexpected tail; object keys inside each still unordered |
| Reordered array | Indexed differences sufficient; optional array_order only when bounded exact element equality establishes permutation, no guessing identity matching |
| Equality |0diffs, not proof of contract/API correctness/root cause/fix |
| Unsupported ambiguity |422 COMPARISON_INVALID; never compare silently rounded values |

**P4-NUM01 numeric refinement proposal:** retain number tokens as bounded decimal data, not JavaScript Number. Normalize sign, coefficient digits (strip insignificant leading/trailing zeros) and decimal exponent; compare exact normalized decimal values without expansion. Thus1,1.0,1e0 equal;0.1 stays exact decimal; -0 equals0. Reject integer-valued magnitudes outside the safe-integer range under the existing unsafe-integer policy, nonfinite/nonJSON forms, tokens>128chars, significant digits>30 or exponent magnitude>1000. This avoids silent binary floating rounding and huge integer expansion. These finite supported-precision details require review before Build; no lossless-parser implementation/library is claimed. No decimal math/eval or arbitrary custom comparator; if a tested bounded token parser cannot be established, stop and request vetted dependency approval.

Proposed resource caps: each input32KiB UTF8, maximum nesting30, combined10000nodes, number token128chars/exponent absolute<=1000, wall-work check25ms proposed pure comparison budget on approved runtime (not measured performance), explicit operation counter always authoritative. Parse first validates whole supported input to avoid hiding malformed tail behind early diff truncation. Reject unsafe property names (__proto__/prototype/constructor) and use maps/null-prototype containers; valid business JSON using those keys deliberately unsupported for safety until reviewed.

Object traversal O(n log n) for lexical key sort; array indexed O(n), memory O(n) within cap, no LCS/cartesian/deep unordered matching/regex filters. Syntax-depth/size/node excess422COMPARISON_INVALID for nested evidence JSON policy, HTTP ingress/evidence-size413 separate. Structured diff generation stop at100entries/16KiB serialized artifact, per-path<=1024, traversal work bound. If output cap/path too long/node traversal stop before all differences counted: truncated=true,totalDifferences=null, returnedDifferenceCount emitted length, summary explicitly partial. No fake total count. Node budget exceed during initial parse rejects whole input; traversal/output stop after validated parse can return bounded truncated artifact. Stable order allows repeatable tests/hashes.

Use RFC6901 JSON Pointer: root empty string, escape ~ as ~0 and / as ~1; arrays0-based indices; slash property path is not filesystem path. Types only object/array/string/number/boolean/null. Diff fields match existing Difference DTO; absent side type omitted rather than invented undefined type. Artifact comparison summary<=1000chars, differences<=100 and16KiB, actual comparedAt server time; retained checksums/input IDs/config reproduce provenance, no duplicated full payloads. Config panel/path ignores/array-unordered/numeric tolerance/schema inference deferred.

## Formal validation boundary and future safety design

Current request rejects schema, schemaUrl, refs, settings and arbitrary URL fields400; multipart415. No formal validation artifact, endpoint or remote $ref fetch; malformed schema cannot become successful validation. Test local AI output schema validation is a different internal security responsibility, not this product feature.

If separately approved later: choose fixed JSON Schema draft, strict bounded schema and instance objects/depth/nodes, precompile trusted or isolated bounded schemas with vetted local validator, reject all external refs/network/regex/executable custom keywords, resolve only bounded local refs with cycle/work limits, no remote meta-schema downloads. Test malformed schemas, recursion, expensive patterns and cache cardinality; propose API/database/error amendments before adding feature. This paragraph is future design guidance, not scope activation or claim current Ajv frontend dependency is approved backend dependency.

## Comparison as AI evidence and frontend behavior

E03 retrieves saved artifact only after owner/live input graph checks. Preview may include exact artifact summary/diffs/config (and raw pair only if selected/shown); comparison is deterministic application finding, not model-authored conclusion. Included artifact must be in exact reviewed payload, text placeholders cannot hide unsent sensitive values. C01 never calls Gemini or target HTTP API. Failed comparison displays actionable bounded syntax/policy reason without echoing raw secret tokens; equality label “No differences under strict-json-v1”, never “API valid”/“bug fixed”.

Planned T4-02/22 and EV4-02: missing/null/type/arrays/escaped keys/duplicates/large/deep/unsafe numeric and parse-tail corpus, deterministic ordering/truncation, two-user refs, duplicate artifact/TX abort, source input deletion, no network/provider spies. Formal schema cases assert unsupported400/no external refs, not successful schema validation. No analyzer runtime tests performed during planning; numeric detail is proposed not silently approved.
