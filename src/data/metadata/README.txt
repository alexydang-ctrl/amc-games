AMC Rendered Dataset + Metadata

Generated: 2026-01-20 18:25 UTC

This zip contains the original 'rendered/' folder plus two metadata files:
- metadata/metadata.csv
- metadata/metadata.json

Fields:
- id: unique key like '2016_AMC_10B_12'
- contest_family: 'AMC'
- level: 8/10/12
- version: A/B (or '' if not present)
- year
- problem_number
- topic: one of Geo, Algebra, Comb, Num theo, General
- topic_confidence: 0..1 heuristic confidence
- difficulty_bucket: Very Easy/Easy/Medium/Hard/Very Hard (Option A via problem number)
- difficulty_range: 1-5, 6-10, 11-15, 16-20, 21-25
- source_path: path to the problem file inside the zip
- content_sha1: hash of raw HTML (helps dedupe)

Notes:
- Topic classification is heuristic (text-based). Diagram-heavy problems may be lower confidence.
- Difficulty is purely by AMC problem-number bucket (Option A).
