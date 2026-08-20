const express = require('express')
const app = express();
require("dotenv").config();

app.use(express.static('public'))

const adminRouter = require('./routes/admin')
const userRouter = require('./routes/user')
const customerRouter  =require('./routes/customer')
const doctorRoute = require('./routes/doctor')
app.set('view engine','ejs')

app.use('/',userRouter)
app.use('/admin',adminRouter)
app.use('/customer',customerRouter)
app.use('/doctor',doctorRoute)

app.listen(3000)