import { Exclude, Expose } from 'class-transformer'
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'

@Entity()
export class Tenancy {
  @PrimaryGeneratedColumn('increment')
  id: number

  @Column({ unique: true })
  name: string

  @Column()
  dbHost: string

  @Column()
  dbName: string

  @Column({ unique: true })
  dbUser: string

  @Expose()
  @Column()
  dbPassword: string

  @Column()
  dbPort: string

  @Column({ type: 'varchar', length: 60, unique: true })
  email: string

  @Exclude()
  @Column({ type: 'varchar', length: 255 })
  password: string

  // POSTGRES
  // @CreateDateColumn({
  //   name: 'created_at',
  //   type: 'timestamptz',
  //   default: () => 'CURRENT_TIMESTAMP',
  // })
  // createdAt: Date;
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
}
