const express = require('express')
const database = require('./config/database')
const bodyParser = require('body-parser')
const cors = require('cors')
const cookieParser = require('cookie-parser')
require('dotenv').config()
const app = express()
const port = process.env.PORT
app.use(cors())
const routeApiVer1 = require('./api/v1/routes/index.route')
database.connect()
app.use(cookieParser())
// parse application/json
app.use(bodyParser.json())

// Routes Version 1
routeApiVer1(app)

app.listen(port, () => {
  console.log(`App listening on port ${port}`)
})
