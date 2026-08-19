const mysql = require('mysql2')

const util = require('util')

let conn = mysql.createConnection({
    host:'localhost',
    user:'root',
    password:'root',
    database:'hospital_website'
})

let exe = util.promisify(conn.query).bind(conn)

module.exports = exe;