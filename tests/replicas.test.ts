import { definePlugin, ZenStackClient } from '@zenstackhq/orm'
import { describe, expect, it } from 'vitest'
import { defineReplicasPlugin } from '../src/plugin'
import { SqliteDialect } from 'kysely'
import SQLite from 'better-sqlite3'
import { schema } from './schema/schema'

describe('Replicas plugin', () => {
  it('rotates via round-robin', async () => {
    let replica1Queried = false
    let replica2Queried = false

    const replica1 = new ZenStackClient(schema, {
      dialect: new SqliteDialect({
        database: new SQLite(':memory:'),
      }),
    }).$use(
      definePlugin({
        id: 'replicas-test',
        onQuery: ({ proceed, args }) => {
          replica1Queried = true
          replica2Queried = false
          return proceed(args)
        },
      }),
    )

    const replica2 = new ZenStackClient(schema, {
      dialect: new SqliteDialect({
        database: new SQLite(':memory:'),
      }),
    }).$use(
      definePlugin({
        id: 'replicas-test',
        onQuery: ({ proceed, args }) => {
          replica2Queried = true
          replica1Queried = false
          return proceed(args)
        },
      }),
    )

    const primary = new ZenStackClient(schema, {
      dialect: new SqliteDialect({
        database: new SQLite(':memory:'),
      }),
    })

    const client = primary.$use(
      defineReplicasPlugin({
        replicas: [replica1, replica2],
      }),
    )

    await Promise.all([primary.$pushSchema(), replica1.$pushSchema(), replica2.$pushSchema()])

    await expect(client.user.findMany()).resolves.toHaveLength(0)

    expect(replica1Queried).toBe(true)
    expect(replica2Queried).toBe(false)

    await client.user.findMany()

    expect(replica1Queried).toBe(false)
    expect(replica2Queried).toBe(true)

    await client.user.findMany()

    expect(replica1Queried).toBe(true)
    expect(replica2Queried).toBe(false)
  })

  it('queries the primary database when provided no replicas', async () => {
    let primaryQueried = false

    const primary = new ZenStackClient(schema, {
      dialect: new SqliteDialect({
        database: new SQLite(':memory:'),
      }),
    }).$use(
      definePlugin({
        id: 'replicas-test',
        onQuery: ({ proceed, args }) => {
          primaryQueried = true
          return proceed(args)
        },
      }),
    )

    const client = primary.$use(
      defineReplicasPlugin({
        replicas: [],
      }),
    )

    await primary.$pushSchema()

    await expect(client.user.findMany()).resolves.toHaveLength(0)

    expect(primaryQueried).toBe(true)

    await client.user.create({
      data: {},
    })

    await expect(client.user.findMany()).resolves.toHaveLength(1)
  })

  it('queries the primary database for write operations', async () => {
    let primaryQueried = false

    const replica1 = new ZenStackClient(schema, {
      dialect: new SqliteDialect({
        database: new SQLite(':memory:'),
      }),
    })

    const replica2 = new ZenStackClient(schema, {
      dialect: new SqliteDialect({
        database: new SQLite(':memory:'),
      }),
    })

    const primary = new ZenStackClient(schema, {
      dialect: new SqliteDialect({
        database: new SQLite(':memory:'),
      }),
    }).$use(
      definePlugin({
        id: 'replicas-test',
        onQuery: ({ proceed, args }) => {
          primaryQueried = true
          return proceed(args)
        },
      }),
    )

    const client = primary.$use(
      defineReplicasPlugin({
        replicas: [replica1, replica2],
      }),
    )

    await Promise.all([primary.$pushSchema(), replica1.$pushSchema(), replica2.$pushSchema()])

    await client.user.create({
      data: {},
    })

    expect(primaryQueried).toBe(true)
  })

  it('does not rotate after write operations', async () => {
    let replica1Queried = false
    let replica2Queried = false

    const replica1 = new ZenStackClient(schema, {
      dialect: new SqliteDialect({
        database: new SQLite(':memory:'),
      }),
    }).$use(
      definePlugin({
        id: 'replicas-test',
        onQuery: ({ proceed, args }) => {
          replica1Queried = true
          replica2Queried = false
          return proceed(args)
        },
      }),
    )

    const replica2 = new ZenStackClient(schema, {
      dialect: new SqliteDialect({
        database: new SQLite(':memory:'),
      }),
    }).$use(
      definePlugin({
        id: 'replicas-test',
        onQuery: ({ proceed, args }) => {
          replica2Queried = true
          replica1Queried = false
          return proceed(args)
        },
      }),
    )

    const primary = new ZenStackClient(schema, {
      dialect: new SqliteDialect({
        database: new SQLite(':memory:'),
      }),
    })

    const client = primary.$use(
      defineReplicasPlugin({
        replicas: [replica1, replica2],
      }),
    )

    await Promise.all([primary.$pushSchema(), replica1.$pushSchema(), replica2.$pushSchema()])

    await client.user.findMany()

    expect(replica1Queried).toBe(true)
    expect(replica2Queried).toBe(false)

    await client.user.create({
      data: {},
    })

    expect(replica1Queried).toBe(true)
    expect(replica2Queried).toBe(false)

    await client.user.deleteMany()

    expect(replica1Queried).toBe(true)
    expect(replica2Queried).toBe(false)
  })

  it('does not alter how the ORM otherwise functions', async () => {
    const replica1 = new ZenStackClient(schema, {
      dialect: new SqliteDialect({
        database: new SQLite(':memory:'),
      }),
    })

    const replica2 = new ZenStackClient(schema, {
      dialect: new SqliteDialect({
        database: new SQLite(':memory:'),
      }),
    })

    const primary = new ZenStackClient(schema, {
      dialect: new SqliteDialect({
        database: new SQLite(':memory:'),
      }),
    })

    const client = primary.$use(
      defineReplicasPlugin({
        replicas: [replica1, replica2],
      }),
    )

    await Promise.all([primary.$pushSchema(), replica1.$pushSchema(), replica2.$pushSchema()])

    await expect(
      client.user.create({
        data: {},
      }),
    ).resolves.toBeTruthy()

    await expect(client.user.deleteMany()).resolves.toMatchObject({
      count: 1,
    })
  })
})
