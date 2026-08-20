const mysql = require('mysql2')
require("dotenv").config();

const util = require('util')


let conn = mysql.createConnection({
    

  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
})

let exe = util.promisify(conn.query).bind(conn)

module.exports = exe;