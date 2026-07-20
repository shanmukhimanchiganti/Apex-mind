---
name: Dashboard SQL counts fix
description: db.execute() returns non-iterable in this workspace's Drizzle setup; use select+count instead.
---

## Rule
Do not use `db.execute<{ count: string }>(sql\`SELECT COUNT(*)...\`)` in this project.

## Why
The result of `db.execute()` is not directly iterable via destructuring (`const [row] = await db.execute(...)`) — throws `TypeError: (intermediate value) is not iterable`.

## How to apply
Use Drizzle's typed query API instead:
```typescript
import { count } from "drizzle-orm";
const [row] = await db.select({ count: count() }).from(someTable);
const total = row?.count ?? 0; // already a number, no parseInt needed
```
