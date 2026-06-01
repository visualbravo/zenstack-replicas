<div align="center">
  <h1>
    ZenStack Replicas
  </h1>

Distribute read operations across different database replicas with the ZenStack ORM.

</div>

<div align="center">
    <a href="https://www.npmjs.com/package/@visualbravo/zenstack-replicas?activeTab=versions">
      <img alt="NPM Version" src="https://img.shields.io/npm/v/%40visualbravo%2Fzenstack-replicas/latest">
    </a>
    <a href="https://www.npmjs.com/package/@visualbravo/zenstack-replicas">
      <img alt="NPM Downloads" src="https://img.shields.io/npm/dm/%40visualbravo%2Fzenstack-replicas">
    </a>
    <a href="https://github.com/visualbravo/zenstack-replicas/actions/workflows/build-and-test.yaml?query=branch%3Adev++">
      <img alt="Build Status" src="https://img.shields.io/github/actions/workflow/status/visualbravo/zenstack-replicas/build-and-test.yaml">
    </a>
    <a href="https://discord.gg/Ykhr738dUe">
      <img alt="Join the ZenStack server" src="https://img.shields.io/discord/1035538056146595961">
    </a>
    <a href="https://github.com/visualbravo/zenstack-replicas/blob/dev/LICENSE">
      <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-green">
    </a>

  <p>
    ℹ️ This project is not affiliated with or endorsed by the ZenStack team.
  </p>
</div>

## Requirements

- ZenStack (version >= `3.3.0`)
- Node.js (version >= `20.0.0`)

## Installation

```bash
npm install @visualbravo/zenstack-replicas
pnpm add @visualbravo/zenstack-replicas
bun add @visualbravo/zenstack-replicas
```

## Sample Usage

```typescript
import { schema } from './zenstack/schema'
import { ZenStackClient } from '@zenstackhq/orm'
import { defineReplicasPlugin } from '@visualbravo/zenstack-replicas'

const replica1 = new ZenStackClient(schema, {
  ...
})

const replica2 = new ZenStackClient(schema, {
  ...
})

const primary = new ZenStackClient(schema, {
  ...
})

const client = primary.$use(
  defineReplicasPlugin({
    replicas: [replica1, replica2],
  }),
)

// replica1
await client.user.findMany()

// replica2
await client.user.findMany()

// replica1
await client.user.findMany()

// primary (write operation)
await client.user.create({
  data: {
    email: 'test@test.com',
  },
})
```

> [!NOTE]
> Replicas are queried in a round-robin pattern.

## License

MIT
