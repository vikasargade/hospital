const express =  require('express')
const router = express.Router()
const session = require('express-session')
const ex1 = require('../db.js')
const image1 = require('express-fileupload')
router.use(express.urlencoded({extended:true}))
router.use(image1())
router.use(express.static('public'))


router.use(session({
    secret:'hospital_secret',
    resave:false,
    saveUninitialized:true
}))

function login_check(req,res,next){  
    if(req.session.pid){
        next()
    }
    else{
        res.redirect('/login')
    }

}

router.get('/',async(req,res)=>{

    let id = 1 // req.session.pid;
    let sql = 'select * from patients where pid=?';
    let customer = await  ex1(sql,[id])
    res.render('customer/dashboard',{customer:customer[0]})
})

router.get('/appointments',async(req,res)=>{
    
    let id = 1 // req.session.cid;

    let sql_doctor = 'select * from doctors';
    let doctors = await ex1(sql_doctor);

       let sql_join= 'select a.*,d.* from appointments as a inner join doctors as d on a.app_dr_name = d.did where a.cid = ?';
    let joindata = await ex1(sql_join,[id])

    // res.send(joindata)

    res.render('customer/appointments',{doctors,joindata})
})

router.post('/book_appointments',async(req,res)=>{
    let {app_dr_name,app_date,app_time,app_reason} = req.body;

    let id = 1// req.session.pid;
    let sql_insert = 'insert into appointments(app_dr_name,app_date,app_time,app_reason,cid,app_status)values(?,?,?,?,?,?)'
    let data = await ex1(sql_insert,[app_dr_name,app_date,app_time,app_reason,id,"pending"]);

     res.redirect('/customer/appointments')
})

router.get('/notifications',(req,res)=>{
    res.render('customer/notifications')
})

router.get('/payments',(req,res)=>{
    res.render('customer/payments')
})

router.get('/prescriptions',(req,res)=>{
    res.render('customer/prescriptions')
})

router.get('/profile',async(req,res)=>{
    let id = 2 // req.session.pid;
    let sql = 'select * from patients where pid=?';
    let customer = await  ex1(sql,[id])
    res.render('customer/profile',{customer:customer[0]})
})

router.post('/profile_save',async(req,res)=>{   

    let {p_image_old, p_name,p_email,p_phone,p_dob,p_bloodgroup,p_gender,p_address} = req.body;
   
    let id=2// req.session.pid;

    if(req.files){
        var image = 'new'
    }
    else{
        var image='old'
    }

    let sql = 'update patients set  p_image=?, p_name=?,p_email=?,p_phone=?,p_dob=?,p_bloodgroup=?,p_gender=?,p_address=? where pid=?';
    let data = await ex1(sql,[p_image_old, p_name,p_email,p_phone,p_dob,p_bloodgroup,p_gender,p_address,id])

    res.redirect('/customer/profile')

    
})

router.get('/reports',(req,res)=>{
    res.render('customer/reports')
})

router.get('/treatment-history',async(req,res)=>{
    
        let id = 2 //req.session.doc_id;
    
        // let sql = 'select * from patients';
        // let patient = await ex1(sql)
    
        let sql_t = 'select c.*, ct.* from patients c inner join treatment_user ct on  c.pid = ct.treatment_pid where ct.treatment_pid=? order by ct.treatment_id desc';
        let join_data = await ex1(sql_t,[id]);
    
        // res.send(join_data)
    
    res.render('customer/treatment-history',{join_data})
});

module.exports = router