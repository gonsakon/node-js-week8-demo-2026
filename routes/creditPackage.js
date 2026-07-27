const express = require('express')

const router = express.Router()
const { dataSource } = require('../db/data-source')
const logger = require('../utils/logger')('CreditPackage')

// 招式 1：find —— SELECT id, name, credit_amount, price FROM "CREDIT_PACKAGE"
router.get('/', async (req, res, next) => {
  try {
    const packages = await dataSource.getRepository('CreditPackage').find({
      select: ['id', 'name', 'credit_amount', 'price'],
    })
    res.json({ status: 'success', data: packages })
  } catch (error) {
    logger.error(error)
    next(error)
  }
})

// 招式 5：create + save
// create() 只是在記憶體做一個物件（同步，❌ 不用 await）
// save() 才真的寫進資料庫（非同步，✅ 要 await）
router.post('/', async (req, res, next) => {
  try {
    const { name, credit_amount, price } = req.body
    if (typeof name !== 'string' || name.trim() === '' ||
        !Number.isInteger(credit_amount) || typeof price !== 'number') {
      res.status(400).json({ status: 'failed', message: '欄位未填寫正確' })
      return
    }
    const repo = dataSource.getRepository('CreditPackage')
    const newPackage = repo.create({ name, credit_amount, price })
    const result = await repo.save(newPackage)
    res.status(201).json({ status: 'success', data: result })
  } catch (error) {
    logger.error(error)
    next(error)
  }
})

// 招式 6：update —— UPDATE "CREDIT_PACKAGE" SET price = ... WHERE id = ...
router.patch('/:id', async (req, res, next) => {
  try {
    const { price } = req.body
    if (typeof price !== 'number') {
      res.status(400).json({ status: 'failed', message: '欄位未填寫正確' })
      return
    }
    const result = await dataSource.getRepository('CreditPackage').update(
      { id: req.params.id },   // 條件（WHERE）
      { price }                // 要改的欄位（SET）
    )
    if (result.affected === 0) {
      res.status(404).json({ status: 'failed', message: '找不到這筆資料' })
      return
    }
    res.json({ status: 'success' })
  } catch (error) {
    logger.error(error)
    next(error)
  }
})

module.exports = router
