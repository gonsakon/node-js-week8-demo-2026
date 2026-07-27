const { EntitySchema } = require('typeorm')

module.exports = new EntitySchema({
  name: 'Course',
  tableName: 'COURSE',
  columns: {
    id: {
      primary: true,
      type: 'uuid',
      generated: 'uuid',
      nullable: false,
    },
    name: {
      type: 'varchar',
      length: 100,
      nullable: false,
    },
    description: {
      type: 'text',
      nullable: false,
    },
    start_at: {
      type: 'timestamp',
    },
    end_at: {
      type: 'timestamp',
    },
    max_participants: {
      type: 'integer',
    },
  },
  // 關聯寫在 relations，不用自己宣告 user_id / skill_id 欄位——joinColumn 會長出來
  relations: {
    User: {
      target: 'User',                    // 指向哪個 entity（用它的 name）
      type: 'many-to-one',               // 多堂課 → 一位教練（W6 的一對多）
      joinColumn: { name: 'user_id' },   // 資料庫實際的外來鍵欄位名
    },
    Skill: {
      target: 'Skill',
      type: 'many-to-one',
      joinColumn: { name: 'skill_id' },
    },
  },
})
