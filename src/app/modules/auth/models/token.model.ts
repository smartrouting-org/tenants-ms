import { RoleType } from '../../roles/roletype.enum'

export interface PayloadToken {
  roles: RoleType[]
  sub: number
}
