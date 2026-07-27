const { DataSource } = require('typeorm')
const config = require('../config/index')

const CreditPackage = require('../entities/CreditPackage')
const User = require('../entities/User')
const Skill = require('../entities/Skill')
const Course = require('../entities/Course')

const dataSource = new DataSource({
  type: 'postgres',
  host: config.get('db.host'),
  port: config.get('db.port'),
  username: config.get('db.username'),
  password: config.get('db.password'),
  database: config.get('db.database'),
  synchronize: config.get('db.synchronize'),   // ⚠️ 鐵律：.env 永遠填 false，結構一律走 Migration
  poolSize: 10,
  entities: [CreditPackage, User, Skill, Course],
  migrations: ['db/migrations/*.js'],
  ssl: config.get('db.ssl')
})

module.exports = { dataSource }
