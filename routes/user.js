const express = require('express')
const router = express.Router()

const  exe1 = require('../db.js')
const session = require('express-session')
router.use(express.urlencoded({extended:true}))
const path = require("path");
const fileUpload = require('express-fileupload')
router.use(fileUpload())
const fs = require("fs");


router.use(session({
    secret:'hospital_secret',
    resave:false,
    saveUninitialized:true
}))

function login_check(req,res,next){
    if(req.session.did){
        next()
    }
    else{
        res.redirect('/login')
    }

}
router.get('',async(req,res)=>{
    let sql = 'select * from departments';
    let dept = await exe1(sql);

    let sql_doctor = 'select * from doctors';
    let doctor = await exe1(sql_doctor);

    let sql_treatment = 'select * from treatments';
    let treatment = await exe1(sql_treatment);
    res.render('index',{dept,doctor,treatment})
})

router.get('/about',(req,res)=>{
    res.render('about')
})

router.get('/departments',async(req,res)=>{
      let sql = 'select * from departments';
    let dept = await exe1(sql);
    res.render('departments',{dept})
})

router.get('/doctors',async(req,res)=>{
    let sql = 'select * from departments';
    let dept = await exe1(sql);

    let dsql = 'select * from doctors';
    let doctor = await exe1(dsql);
    res.render('doctors',{dept,doctor})
})

router.get('/services',(req,res)=>{
    res.render('services')
})

router.get('/blog',(req,res)=>{
    res.render('blog')
})

router.get('/contact',(req,res)=>{
    res.render('contact')
})

router.get('/doctor-details/:id',async(req,res)=>{
    let id = req.params.id;
    let sql = 'select * from doctors where did=?';
    let data = await exe1(sql,[id]);
    // res.send("hello",data[0]);
    res.render('doctor-details',{doctor:data[0]})
})

router.get('/gallery',(req,res)=>{
    res.render('gallery')
})

router.get('/login',(req,res)=>{
    res.render('login')
})


router.post('/login_check',async(req,res)=>{
    let{email,password} = req.body;

    let sql= 'select * from doctors where demail=? and dpassword=?';
    let doctor = await exe1(sql,[email,password]);

    let sql_patient = 'select * from patients where p_email=? and p_confirmPassword=?';
    let patient = await exe1(sql_patient,[email,password])
   

    if(doctor[0]){
        req.session.did = doctor[0].did;
        req.session.dname = doctor[0].dname;
        
       res.redirect('/doctor/')
    
    }
    else if(patient[0]){
        req.session.pid = patient[0].pid;
        req.session.pname = patient[0].p_name;
        res.redirect('/customer/')
    }

    else{
        res.send('RECORD NOT FOUND')
    }
})


router.get('/forgot-password',(req,res)=>{
    res.render('forgot-password')
})

router.get('/register',(req,res)=>{
    res.render('register')
})

router.post('/register_save',async(req,res)=>{
let{p_name,p_email,p_phone,p_password,p_confirmPassword} = req.body;

let sql = 'select * from patients where p_email = ?'
let patient = exe1[sql,[p_email]]

if(patient){
    res.send("Patients is already Exits")
}

else{
    let sql_insert = 'insert into patients(p_name,p_email,p_phone,p_confirmPassword)values(?,?,?,?)';
    let data = await exe1(sql_insert,[p_name,p_email,p_phone,p_confirmPassword]);
    res.redirect('/login')
}

})

router.get('/testimonials',(req,res)=>{
    res.render('testimonials')
})

router.get('/treatment',(req,res)=>{
    res.render('treatment')
})

router.get('/appointment',async(req,res)=>{
    let sql_dept = 'select * from departments';
    let dept = await exe1(sql_dept);

    let sql_doctor =  'select * from doctors';
    let doctor = await exe1(sql_doctor);
    res.render('appointment',{dept,doctor})
})

router.post('/appointment_save',async(req,res)=>{
    
    // res.send(req.body);

    let {app_patientname,app_phone,app_email,app_departmentid,app_doctorid,app_date,app_time,app_reason} = req.body;

    let sql_insert = 'insert into appointment_user(app_patientname,app_phone,app_email,app_departmentid,app_doctorid,app_date,app_time,app_reason,status)values(?,?,?,?,?,?,?,?,?)';
    let data = await exe1(sql_insert,[app_patientname,app_phone,app_email,app_departmentid,app_doctorid,app_date,app_time,app_reason,"pending"]);

    res.redirect('/appointment')

})

module.exports = router