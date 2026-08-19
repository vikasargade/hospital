const express = require('express')
const router = express.Router()
const  exe1 = require('../db.js')
const session = require('express-session')
router.use(express.urlencoded({extended:true}))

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

router.get('/',async(req,res)=>{
    let id = 1 //req.session.did;
    // res.send(id);

    let sql = 'select * from doctors where did=?';
    let doctor = await exe1(sql,[id]);
    
    res.render('doctor/dashboard',{doctor:doctor[0]})
})

router.get('/appointments',async(req,res)=>{

    let id =2 // req.session.did;
    let sql = 'select a.*,p.* from appointments as a inner join patients as p on a.cid = p.pid where a.app_dr_name=? and a.app_status="pending" ';
    let joindata = await exe1(sql,[id]);
    // res.send(joindata)

    let sql_confirm = 'select a.*,p.* from appointments as a inner join patients as p on a.cid = p.pid where a.app_dr_name=? and a.app_status="confirm"';
    let confirm = await exe1(sql_confirm,[id])

    let sql_rejected = 'select a.*,p.* from appointments as a inner join patients as  p on a.cid = p.pid where a.app_dr_name=? and a.app_status="reject"'
    let rejected = await exe1(sql_rejected,[id]);

    
    let sql_completed = 'select a.*,p.* from appointments as a inner join patients as  p on a.cid = p.pid where a.app_dr_name=? and a.app_status="complete"'
    let completed = await exe1(sql_completed,[id]);

    res.render('doctor/appointments',{joindata,confirm,rejected,completed})
})

router.get('/app_confirm/:id',async(req,res)=>{

    let id = req.params.id;
    let sql = 'update appointments set app_status=? where appId=?';
    let data = await exe1(sql,['confirm',id])
    res.redirect('/doctor/appointments')
})

router.get('/app_reject/:id',async(req,res)=>{

    
    let id = req.params.id;
    let sql = 'update appointments set app_status=? where appId=?';
    let data = await exe1(sql,['reject',id])
    res.redirect('/doctor/appointments')
})

router.get('/app_complete/:id',async(req,res)=>{
    let id= req.params.id;
    let sql= 'update appointments set app_status=? where appId=?';
   let data= await exe1(sql,['complete',id]);
    res.redirect('/doctor/appointments')
})

router.get('/patients',async(req,res)=>{
    let sql = 'select * from patients';
    let patients_data = await exe1(sql) 
    res.render('doctor/patients',{patients_data})
})

router.get('/patient_detail/:id',async(req,res)=>{
    let id = req.params.id;

    let sql = 'select * from patients where pid=?';
    let data = await exe1(sql,[id])

    let sql_p_detail = 'select * from appointments where cid=? order by appId desc';
    let appointment = await exe1(sql_p_detail,[id]);

    res.render('doctor/patient_detail',{patients_data:data[0], appointment:appointment[0]})
})

router.get('/prescription',async(req,res)=>{

    let doc_id = 1 // req..session.doc_id;

    let sql = 'select * from patients';
    let patients = await exe1(sql);

    let sql_pre = 'select* from prescription where doc_id=?';
    let prescription = await exe1(sql_pre,[doc_id]);
    res.render('doctor/prescription',{patients,prescription})
})

router.get('/prescription_view/:id/:pid',async(req,res)=>{
    let id = req.params.id;
    let pid = req.params.pid;
    let doc_id = 1 // req.session.doc_id;

    let sql = 'select * from prescription p left join prescription_medicine m on p.pre_id = m.pre_id where p.pre_id=? ';
    let pre_data = await exe1(sql,[id]);

    let sql_doctor = 'select * from doctors where did=?';
    let doctor = await exe1(sql_doctor,[doc_id]);

    let sql_patient = 'select * from patients where pid=?';
    let patient = await exe1(sql_patient,[pid]);

    // res.send(doctor)

    res.render('doctor/prescription_view',{pre_data,doctor:doctor[0],patient:patient[0]})
})

router.post('/prescription_save',async(req,res)=>{
    let doc_id=1  //req.session.doc_id
    let {p_id,pre_date,pre_diagnosis,medicine,dosage,frequency,duration,advice} = req.body;

    let sql_pre = 'insert into prescription(p_id,doc_id,pre_date,pre_diagnosis,advice)values(?,?,?,?,?)';
    let data_pre = await exe1(sql_pre,[p_id,doc_id,pre_date,pre_diagnosis,advice]);

    let pre_id_from_presecation_table = data_pre.insertId; // this line return pre_id of presecation table to inert data in medicine table using forein key)

    for(let i=0;i<medicine.length;i++){
        let sql_medicine = 'insert into prescription_medicine(pre_id,medicine,dosage,frequency,duration)values(?,?,?,?,?)';
        let data_medicine = await exe1(sql_medicine,[pre_id_from_presecation_table ,medicine[i],dosage[i],frequency[i],duration[i]]);
    }

    // res.send(req.body);

    res.redirect('/doctor/prescription')
})

router.get('/profile',async(req,res)=>{
    let id = 2// req.session.did;
    let sql = 'select * from doctors where did=?';
    let doctor = await exe1(sql,[id]);

    let sql_dept = 'select * from departments';
    let dept  = await exe1(sql_dept)

    let sql_doctor_moredetails = 'select * from doctor_more_details where did=?';
    let doctor_md  = await exe1(sql_doctor_moredetails,[id]);

    res.render('doctor/profile',{doctor:doctor[0], dept:dept, doctor_md:doctor_md[0]})
})

router.post('/profile_save',async(req,res)=>{
    // res.send(req.body);
    let id = 2 //req.session.did;
    let{dname,dphone,dspecialty,doc_departmentId,dgender} = req.body;
    let {daddress,ddesc,dlang,dtimetableday,dtimetabletime} = req.body;

    let sql_update = 'update doctors set dname=?,dphone=?,dspecialty=?,doc_departmentId=?,dgender=? where did=?';
    let doctor_update = await exe1(sql_update,[dname,dphone,dspecialty,doc_departmentId,dgender,id])

    let sql_select_moredetails = 'select * from doctor_more_details where did=?';
    let doctor_more_details = await exe1(sql_select_moredetails,[id]);

    if(doctor_more_details[0]){

        let sql_update_moredetails = 'update doctor_more_details set daddress=?,ddesc=?,dlang=?,dtimetableday=?,dtimetabletime=? where did=?';
        let updated_moredetails = await exe1(sql_update_moredetails,[daddress,ddesc,dlang,dtimetableday,dtimetabletime,id])
    }
    else{

        let sql_insert_moredetails = 'insert into doctor_more_details(did,daddress,ddesc,dlang,dtimetableday,dtimetabletime) values(?,?,?,?,?,?) ';
        let inserted_doctor_more_details  = await exe1(sql_insert_moredetails,[id,daddress,ddesc,dlang,dtimetableday,dtimetabletime]);
   
    }
    res.redirect('/doctor/profile')
})

router.get('/reports',(req,res)=>{
    res.render('doctor/reports')
})

router.get('/schedule',(req,res)=>{
    res.render('doctor/schedule')
})

router.get('/treatment',async(req,res)=>{

    let id = 1 //req.session.doc_id;

    let sql = 'select * from patients';
    let patient = await exe1(sql)

    let sql_t = 'select c.*, ct.* from patients c inner join treatment_user ct on  c.pid = ct.treatment_pid where ct.doc_id=? order by ct.treatment_id desc limit 5';
    let join_data = await exe1(sql_t,[id]);

    // res.send("hello",req.body)

    res.render('doctor/treatment',{patient,join_data})
})

router.post('/treatment_save',async(req,res)=>{

    let id =1 // req.session.doc_id;

    let {treatment_pid,treatment_disease,treatment_diagnosis,treatment_notes,treatment_medicines,treatment_nextVisit} = req.body;

    let sql = 'insert into treatment_user(treatment_pid,treatment_disease,treatment_diagnosis,treatment_notes,treatment_medicines,treatment_nextVisit,doc_id)values(?,?,?,?,?,?,?)'
    let data = await exe1(sql,[treatment_pid,treatment_disease,treatment_diagnosis,treatment_notes,treatment_medicines,treatment_nextVisit,id])


    res.redirect('/doctor/treatment');

})

module.exports = router