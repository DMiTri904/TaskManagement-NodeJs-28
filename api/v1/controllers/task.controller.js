const Task = require('../models/task.model')
const paginationHelper = require('../../../helpers/pagination')
const searchHelper = require('../../../helpers/search')

// [GET] /api/v1/tasks
module.exports.index = async (req, res) => {
  const find = {
    $or: [{ createdBy: req.user.id }, { listUser: req.user.id }],
    deleted: false
  }
  if (req.query.status) {
    find.status = req.query.status
  }

  const objectSearch = searchHelper(req.query)
  if (objectSearch.regex) {
    find.title = objectSearch.regex
  }
  // Pagination
  const initPagination = { currentPage: 1, limitItems: 2 }
  const countTasks = await Task.countDocuments(find)

  let objectPagination = paginationHelper(initPagination, req.query, countTasks)

  // Sort
  const sort = {}

  if (req.query.sortKey && req.query.sortValue) {
    sort[req.query.sortKey] = req.query.sortValue
  }
  // Sort
  const tasks = await Task.find(find)
    .sort(sort)
    .limit(objectPagination.limitItems)
    .skip(objectPagination.skip)

  res.json(tasks)
}

// [GET] /api/v1/tasks/detail/:id
module.exports.detail = async (req, res) => {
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
}

// [PATCH] /api/v1/tasks/change-status/:id
module.exports.changeStatus = async (req, res) => {
  try {
    const id = req.params.id
    const status = req.body.status
    await Task.updateOne(
      {
        _id: id
      },
      {
        status
      }
    )

    res.json({
      code: 200,
      message: 'Cập nhật trạng thái thành công!'
    })
  } catch (error) {
    res.json({
      code: 400,
      message: 'Không tồn tại'
    })
  }
}

// [PATCH] /api/v1/tasks/change-multi
module.exports.changeMulti = async (req, res) => {
  try {
    const { ids, key, value } = req.body
    switch (key) {
      case 'status':
        await Task.updateMany(
          {
            _id: { $in: ids }
          },
          {
            status: value
          }
        )
        res.json({
          code: 200,
          message: 'Cập nhật trạng thái thành công!'
        })
        break
      case 'deleted':
        await Task.updateMany(
          {
            _id: { $in: ids }
          },
          {
            deleted: value,
            deletedAt: new Date()
          }
        )
        res.json({
          code: 200,
          message: 'Xóa thành công!'
        })
        break
      default:
        res.json({
          code: 400,
          message: 'Không tồn tại!'
        })
        break
    }
  } catch (error) {
    res.json({
      code: 400,
      message: 'Không tồn tại!'
    })
  }
}

// [POST] /api/v1/tasks/create
module.exports.create = async (req, res) => {
  try {
    req.body.createdBy = req.user.id
    console.log(req.body)
    const task = new Task(req.body)
    const data = await task.save()
    res.json({
      code: 200,
      message: 'Tạo công việc thành công!',
      data
    })
  } catch (error) {
    res.json({
      code: 400,
      message: 'Lỗi!'
    })
  }
}

// [PATCH] /api/v1/tasks/edit/:id
module.exports.edit = async (req, res) => {
  try {
    const id = req.params.id
    await Task.updateOne(
      {
        _id: id
      },
      req.body
    )

    res.json({
      code: 200,
      message: 'Cập nhật thành công!'
    })
  } catch (error) {
    res.json({
      code: 400,
      message: 'Lỗi!'
    })
  }
}

// [DELETE] /api/v1/tasks/delete/:id
module.exports.delete = async (req, res) => {
  try {
    const id = req.params.id
    await Task.updateOne(
      {
        _id: id
      },
      {
        deleted: true,
        deleteAt: new Date()
      }
    )

    res.json({
      code: 200,
      message: 'Xóa thành công!'
    })
  } catch (error) {
    res.json({
      code: 400,
      message: 'Lỗi!'
    })
  }
}
