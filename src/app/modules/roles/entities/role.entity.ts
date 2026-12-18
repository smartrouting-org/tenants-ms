import { BaseEntity, Column, CreateDateColumn, Entity, JoinColumn, ManyToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'
import { User } from '../../users/entities/user.entity'

@Entity('roles')
export class Role extends BaseEntity {
  @PrimaryGeneratedColumn('increment')
  id: number

  @Column({ type: 'varchar', length: 20, nullable: false })
  name: string

  @Column({ type: 'varchar', length: 20, nullable: true })
  description: string

  @ManyToMany(() => User, (user) => user.roles)
  @JoinColumn()
  users: User[]

  @Column({ type: 'varchar', default: 'ACTIVE', length: 8 })
  status: string

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date
}
