const express = require('express')

const router = express.Router()
const { dataSource } = require('../db/data-source')
const logger = require('../utils/logger')('Courses')

// 招式 2：relations —— 把外來鍵指著的資料一起撈回來（JOIN 的感覺）
// 招式 3：巢狀 select —— 連 relation 裡要哪些欄位都能指定
router.get('/', async (req, res, next) => {
  try {
    const courses = await dataSource.getRepository('Course').find({
      select: {
        id: true,
        name: true,
        start_at: true,
        end_at: true,
        max_participants: true,
        User: { name: true },    // 巢狀：教練只要名字
        Skill: { name: true },   // 巢狀：技能只要名字
      },
      relations: { User: true, Skill: true },
    })
    res.json({ status: 'success', data: courses })
  } catch (error) {
    logger.error(error)
    next(error)
  }
})

// 招式 4：findOne —— WHERE id = ... 只拿一筆，找不到回 null
router.get('/:id', async (req, res, next) => {
  try {
    const course = await dataSource.getRepository('Course').findOne({
      where: { id: req.params.id },
      relations: { User: true, Skill: true },
    })
    if (!course) {
      res.status(404).json({ status: 'failed', message: '找不到這堂課' })
      return
    }
    res.json({ status: 'success', data: course })
  } catch (error) {
    logger.error(error)
    next(error)
  }
})

module.exports = router
