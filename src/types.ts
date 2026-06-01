import type {
  ClientContract,
  ClientOptions,
  ExtClientMembersBase,
  ExtQueryArgsBase,
  ExtResultBase,
} from '@zenstackhq/orm'
import type { SchemaDef } from '@zenstackhq/schema'

export type ReplicasPluginOptions<Schema extends SchemaDef> = {
  replicas: ClientContract<
    Schema,
    ClientOptions<Schema>,
    ExtQueryArgsBase,
    ExtClientMembersBase,
    ExtResultBase
  >[]
}
