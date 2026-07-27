const express = require('express')

const router = express.Router()
const { dataSource } = require('../db/data-source')
const logger = require('../utils/logger')('CreditPackage')

// 三個守門小函式——從上屆 week5 一路用到 capstone，W9 會搬進 controllers
function isUndefined (value) {
  return value === undefined
}

function isNotValidSting (value) {
  return typeof value !== 'string' || value.trim().length === 0 || value === ''
}

function isNotValidInteger (value) {
  return typeof value !== 'number' || value < 0 || value % 1 !== 0
}

// 招式 1：find —— SELECT id, name, credit_amount, price FROM "CREDIT_PACKAGE"
router.get('/', async (req, res, next) => {
  try {
    const packages = await dataSource.getRepository('CreditPackage').find({
      select: ['id', 'name', 'credit_amount', 'price']
    })
    res.status(200).json({
      status: 'success',
      data: packages
    })
  } catch (error) {
    logger.error(error)
    next(error)
  }
})

// 招式 5：create + save
// create() 只是在記憶體做一個物件（同步，不用 await）；save() 才真的寫進資料庫（要 await）
router.post('/', async (req, res, next) => {
  try {
    const { name, credit_amount, price } = req.body
    if (isUndefined(name) || isNotValidSting(name) ||
      isUndefined(credit_amount) || isNotValidInteger(credit_amount) ||
      isUndefined(price) || isNotValidInteger(price)) {
      res.status(400).json({
        status: 'failed',
        message: '欄位未填寫正確'
      })
      return
    }
    const creditPackageRepo = dataSource.getRepository('CreditPackage')
    const existPackage = await creditPackageRepo.find({
      where: { name }
    })
    if (existPackage.length > 0) {
      res.status(409).json({
        status: 'failed',
        message: '資料重複'
      })
      return
    }
    const newPackage = creditPackageRepo.create({ name, credit_amount, price })
    const result = await creditPackageRepo.save(newPackage)
    res.status(200).json({
      status: 'success',
      data: result
    })
  } catch (error) {
    logger.error(error)
    next(error)
  }
})

// 招式 6：delete —— DELETE FROM "CREDIT_PACKAGE" WHERE id = ...
router.delete('/:creditPackageId', async (req, res, next) => {
  try {
    const { creditPackageId } = req.params
    if (isUndefined(creditPackageId) || isNotValidSting(creditPackageId)) {
      res.status(400).json({
        status: 'failed',
        message: 'ID錯誤'
      })
      return
    }
    const result = await dataSource.getRepository('CreditPackage').delete(creditPackageId)
    if (result.affected === 0) {
      res.status(400).json({
        status: 'failed',
        message: 'ID錯誤'
      })
      return
    }
    res.status(200).json({
      status: 'success'
    })
  } catch (error) {
    logger.error(error)
    next(error)
  }
})

module.exports = router
