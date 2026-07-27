/**
 * Seeder —— 種一點資料，證明表真的能用。
 * 規則：可重複執行（先清空、再種入），跑兩次資料不會翻倍。
 * 執行順序：一定要先 npm run migration:run（表都還沒有，種什麼）
 */
const { dataSource } = require('./data-source')

/** 清空：被 FK 指著的表最後刪（先刪 COURSE，再 USER / SKILL）。
 *  不用 clear()（TRUNCATE 會被 FK 擋）、不用 delete({})（TypeORM 拒絕空條件）。 */
async function clearAll() {
  for (const name of ['Course', 'User', 'Skill', 'CreditPackage']) {
    if (dataSource.hasMetadata(name)) {
      await dataSource.createQueryBuilder().delete().from(name).execute()
    }
  }
}

async function main() {
  await dataSource.initialize()
  await clearAll()

  const skillRepo = dataSource.getRepository('Skill')
  const userRepo = dataSource.getRepository('User')
  const courseRepo = dataSource.getRepository('Course')
  const packageRepo = dataSource.getRepository('CreditPackage')

  // 1. 先種「被指著」的表：SKILL、USER（COURSE 的外來鍵指著它們）
  const [weight, yoga, cycling] = await skillRepo.save([
    { name: '重訓' },
    { name: '瑜珈' },
    { name: '飛輪' },
  ])

  const [hagrid, mei] = await userRepo.save([
    { name: '海格教練', email: 'coach1@livefit.tw', role: 'COACH' },
    { name: '小美教練', email: 'coach2@livefit.tw', role: 'COACH' },
  ])

  // 2. 再種 COURSE：relation 直接塞整個物件，TypeORM 自己把 id 填進 user_id / skill_id
  await courseRepo.save([
    { name: '肌力入門班', description: '從零開始的重量訓練', start_at: '2026-08-03 19:00:00', end_at: '2026-08-03 20:30:00', max_participants: 10, User: hagrid, Skill: weight },
    { name: '週末飛輪', description: '汗水淋漓的有氧時光', start_at: '2026-08-08 10:00:00', end_at: '2026-08-08 11:00:00', max_participants: 20, User: mei, Skill: cycling },
    { name: '晨間瑜珈', description: '喚醒身體的一天', start_at: '2026-08-05 07:00:00', end_at: '2026-08-05 08:00:00', max_participants: 15, User: mei, Skill: yoga },
    { name: '核心特訓', description: '腹肌是練出來的', start_at: '2026-08-06 19:00:00', end_at: '2026-08-06 20:00:00', max_participants: 12, User: hagrid, Skill: weight },
  ])

  // 3. 組合包（單表，跟上面三張沒關聯）
  await packageRepo.save([
    { name: '7 堂組合包方案', credit_amount: 7, price: 1400 },
    { name: '14 堂組合包方案', credit_amount: 14, price: 2520 },
    { name: '21 堂組合包方案', credit_amount: 21, price: 4800 },
  ])

  console.log('🌱 seed 完成')
  await dataSource.destroy()
}

main().catch((e) => { console.error('seed 失敗：', e.message); process.exit(1) })
