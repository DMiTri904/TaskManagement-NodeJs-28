const express = require('express')
const router = express.Router()
const Task = require('../../../models/task.model')

// [GET] /api/v1/tasks
router.get('/', async (req, res) => {
  const find = {
    deleted: false
  }
  if (req.query.status) {
    find.status = req.query.status
  }

  const tasks = await Task.find(find)

  res.json(tasks)
})

// [GET] /api/v1/tasks/detail/:id
router.get('/detail/:id', async (req, res) => {
  try {
    const id = req.params.id
    const task = await Task.find({
      _id: id,
      deleted: false
    })

    res.json(task)
  } catch (error) {
    res.json('Không tìm thấy!')
  }
})
module.exports = router
