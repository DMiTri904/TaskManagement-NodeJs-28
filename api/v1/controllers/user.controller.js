const User = require('../models/user.model')
const ForgotPassword = require('../models/forgot-password.model')
const md5 = require('md5')
const generateHelper = require('../../../helpers/generate')
const sendMailHelper = require('../../../helpers/sendMail')
const generate = require('../../../helpers/generate')

// [POST] /api/v1/users/register
module.exports.register = async (req, res) => {
  req.body.password = md5(req.body.password)

  const existEmail = await User.findOne({
    email: req.body.email,
    deleted: false
  })
  if (existEmail) {
    res.json({
      code: 400,
      message: 'Email đã tồn tại!'
    })
  } else {
    const user = new User({
      fullName: req.body.fullName,
      email: req.body.email,
      password: req.body.password,
      token: generate.generateRandomString(20)
    })

    user.save()
    const token = user.token
    res.cookie('token', token)
    res.json({
      code: 200,
      message: 'Tạo tại khoản thành công!',
      token
    })
  }
}
// [POST] /api/v1/users/login
module.exports.login = async (req, res) => {
  const email = req.body.email
  const password = req.body.password
  const user = await User.findOne({
    email: req.body.email,
    deleted: false
  })
  if (!user) {
    res.json({
      code: 400,
      message: 'Email không tồn tại!'
    })
    return
  }

  if (md5(password) !== user.password) {
    res.json({
      code: 400,
      message: 'Sai mật khẩu!'
    })
    return
  }
  const token = user.token
  res.cookie('token', token)

  res.json({
    code: 200,
    message: 'Đăng nhập thành công!',
    token
  })
}

// [POST] /api/v1/password/forgot
module.exports.forgotPassword = async (req, res) => {
  const email = req.body.email
  const user = await User.findOne({
    email: req.body.email,
    deleted: false
  })
  if (!user) {
    res.json({
      code: 400,
      message: 'Email không tồn tại!'
    })
    return
  }
  const otp = generateHelper.generateRandomNumber(8)
  const timeExpire = 5
  // Lưu vào database
  const objectForgotPassword = {
    email,
    otp,
    expireAt: Date.now() + timeExpire * 60 * 1000
  }
  const forgotPassword = new ForgotPassword(objectForgotPassword)
  await forgotPassword.save()

  //Gửi OTP qua email user
  const subject = 'Mã OTP xác minh lấy lại mật khẩu'
  const html = `
    Mã OTP xác minh lấy lại mật khẩu là <b>${otp}</b>. Thời hạn sử dụng trong ${timeExpire} phút. Lưu ý không được để lộ mã OTP`

  sendMailHelper.sendMail(email, subject, html)
  res.json({
    code: 200,
    message: 'Đã gửi mã OTP qua email!'
  })
}

// [POST] /api/v1/password/otp
module.exports.otpPassword = async (req, res) => {
  const email = req.body.email
  const otp = req.body.otp

  const result = await ForgotPassword.findOne({
    email,
    otp
  })
  if (!result) {
    res.json({
      code: 400,
      message: 'OTP không hợp lệ!'
    })
    return
  }

  const user = await User.findOne({
    email
  })

  const token = user.token
  res.cookie('token', token)

  res.json({
    code: 200,
    message: 'Xác thực thành công!',
    token
  })
}

// [POST] /api/v1/password/reset
module.exports.resetPassword = async (req, res) => {
  const token = req.body.token
  const password = req.body.password

  const user = await User.findOne({
    token
  })

  if (md5(password) === user.password) {
    res.json({
      code: 400,
      message: 'Vui lòng nhập mật khẩu mới khác mật khẩu cũ.'
    })
    return
  }

  await User.updateOne(
    {
      token
    },
    {
      password: md5(password)
    }
  )
  res.json({
    code: 200,
    message: 'Đổi mật khẩu thành công!'
  })
}
// [GET] /api/v1/detail
module.exports.detail = async (req, res) => {
  res.json({
    code: 200,
    message: 'thành công!',
    info: req.user
  })
}
// [GET] /api/v1/list
module.exports.list = async (req, res) => {
  const users = await User.find({ deleted: false }).select('fullName email')
  res.json({
    code: 200,
    message: 'thành công!',
    users
  })
}
