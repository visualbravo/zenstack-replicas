import { definePlugin, AllReadOperations, type RuntimePlugin } from '@zenstackhq/orm'
import type { SchemaDef } from '@zenstackhq/schema'
import type { ReplicasPluginOptions } from './types'

const readOperations = new Set<string>(AllReadOperations)

function lowerCaseFirst(input: string) {
  return input.charAt(0).toLowerCase() + input.slice(1)
}

export function defineReplicasPlugin<Schema extends SchemaDef>(
  options: ReplicasPluginOptions<Schema>,
): RuntimePlugin<Schema, {}, {}, {}> {
  let replicaCurrentIndex = 0

  const getReplica = () => {
    const replica = options.replicas[replicaCurrentIndex]

    replicaCurrentIndex++

    if (replicaCurrentIndex >= options.replicas.length) {
      replicaCurrentIndex = 0
    }

    return replica
  }

  return definePlugin({
    id: 'replicas',
    name: 'Replicas',
    description: 'Distributes read operations across different database replicas.',

    onQuery: ({ model, operation, args, proceed }) => {
      if (!readOperations.has(operation)) {
        return proceed(args)
      }

      const replica = getReplica()

      if (!replica) {
        return proceed(args)
      }

      return (replica as any)[lowerCaseFirst(model)][operation](args)
    },
  })
}
