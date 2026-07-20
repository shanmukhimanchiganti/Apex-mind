---
name: Orval zod-v3 anonymous-object rule
description: Avoid zod.looseObject generation in Orval when targeting zod v3.
---

## Rule
Never use bare `type: object` (no properties) or inline anonymous nested objects in OpenAPI specs when using Orval with zod v3.

## Why
Orval generates `zod.looseObject({})` for bare objects, which does not exist in zod v3 (only in zod v4). This causes `tsc --build` to fail in the typecheck step of codegen.

## How to apply
- All nested objects must be extracted as named component schemas under `components/schemas/`.
- For fields that would naturally be `type: object` without structure (e.g. a JSON blob), use `type: string` instead and serialize the value with `JSON.stringify()` on the server.
- Inline `items` objects inside arrays must also be named schemas.
- After fixing, run `pnpm --filter @workspace/api-spec run codegen` to verify clean output.
