import { Exclude } from 'class-transformer'
import { Role } from '../../roles/entities/role.entity'
import { Column, CreateDateColumn, Entity, JoinTable, ManyToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'

@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn()
  id: number
  @Column({ type: 'varchar', length: 50, unique: true })
  email: string

  // Exclude the password from the json response
  @Exclude()
  @Column({ type: 'varchar', length: 255 })
  password: string

  // @Column({ type: 'varchar', length: 20 })
  // role: string;
  @ManyToMany(() => Role, (role) => role.users, { eager: true })
  @JoinTable({
    name: 'user_roles',
    joinColumn: { name: 'user_id' },
    inverseJoinColumn: { name: 'role_id' },
  })
  roles: Role[]

  @Column({ type: 'varchar', default: 'ACTIVE', length: 8 })
  status: string

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP(6)',
  })
  createdAt: Date

  @UpdateDateColumn({
    name: 'updated_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP(6)',
  })
  updatedAt: Date

  // @OneToOne(() => Customer, (customer) => customer.user, { nullable: true })
  // @JoinColumn({ name: 'customer_id' })
  // customer: Customer;
}
