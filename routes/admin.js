const express = require('express')
const router = express.Router();
const  exe1 = require('../db.js')
const session = require('express-session')
router.use(express.urlencoded({extended:true}))
const path = require("path");
const fileUpload = require('express-fileupload')
// router.use(fileUpload())
const fs = require("fs");

router.use(session({
    secret:'hospital_secret',
    resave:false,
    saveUninitialized:true
}))

function login_check(req,res,next){
    if(req.session.aid){
        next()
    }
    else{
        res.redirect('/admin/login')
    }

}

router.get('/login',(req,res)=>{
    res.render('admin/login')
})

router.post('/login_save',async(req,res)=>{

    let{email,password} = req.body;
    let sql = 'select * from admin_login where email=? and password=?';
    let data = await exe1  (sql,[email,password]);

    if(data){
        req.session.aid = data[0].aid;
       res.redirect('/admin/dashboard')
    }
    else{
         res.redirect('/admin/login')
    }
})

router.get('/logout',(req,res)=>{
    req.session.destroy();
     res.redirect('/admin/login')
})

router.get('/dashboard', (req,res)=>{
    res.render('admin/dashboard')
})

router.get('/appointments',(req,res)=>{
    res.render('admin/appointments')
})

router.get('/departments',async(req,res)=>{
    let sql = 'select * from departments';
    let data = await exe1(sql);
 
    res.render('admin/departments',{dept:data,editDept:null})
})

router.post('/departments_save', async(req,res)=>{

    let {dept_name,dept_icon, dept_image,dept_beds,dept_desc} = req.body;

    let sql = 'insert into departments(dept_name,dept_icon, dept_image,dept_beds,dept_desc) values(?,?,?,?,?)';

    let data = await exe1(sql,[dept_name,dept_icon, dept_image,dept_beds,dept_desc]);

    res.redirect('/admin/departments')
  
})

router.get('/department_delete/:id',(req,res)=>{
    let id = req.params.id;

    let sql = 'delete from departments where did=?';
    let data = exe1(sql,[id])
    res.redirect('/admin/departments')

})


router.get('/department_edit/:id', async (req, res) => {
    let id = req.params.id;

    let sql_dept = 'select * from departments';
    let dept = await exe1(sql_dept)

    let sql = "SELECT * FROM departments WHERE did = ?";
    let editDept = await exe1(sql, [id]);


    res.render("admin/departments", { dept:dept,editDept: editDept[0]});
});

router.post('/departments_update/:id', async (req, res) => {

    let id = req.params.id;

let {dept_name,dept_icon, dept_image,dept_beds,dept_desc} = req.body;

    let sql = ' update departments set dept_name=?,dept_icon=?,dept_image=?, dept_beds=?, dept_desc=?  WHERE did=?';

    let data = await exe1(sql, [dept_name,dept_icon, dept_image,dept_beds,dept_desc,id ]);

    res.redirect("/admin/departments");
});

// router.get('/doctors',async(req,res)=>{
//     let sql = 'select * from departments';
//     let dept = await exe1(sql);

//     let sql_doctors = 'select * from doctors';
//     let doctor= await exe1(sql_doctors);

//     res.render('admin/doctors',{dept,doctor, editMode: false})
// })

// router.post('/doctor_save',async(req,res)=>{
//     let {dname,dspecialty,doc_departmentId,dexperience,dfees,drating,demail,dphone,dgender,dpassword} = req.body;

//     let img = req.files.dimage;
//     let imageName = Date.now() + img.name;

//     let imagePath = path.join(__dirname,'../','public/images',imageName)

//     img.mv(imagePath,(err)=>{})

//     let sql_doctor = 'insert into doctors(dname,dspecialty,doc_departmentId,dexperience,dfees,drating,demail,dphone,dgender,dpassword,dimage) values(?,?,?,?,?,?,?,?,?,?,?) ';
    
//     let data = await exe1(sql_doctor,[dname,dspecialty,doc_departmentId,dexperience,dfees,drating,demail,dphone,dgender,dpassword,imageName]);

//    const dept = await exe1('SELECT * FROM departments');
  

//     res.render('admin/doctors', {
//         dept,
//         doctors:data,
//         doctor: null,
//         editMode: false
//     });

// })


// router.get("/doctor_edit/:did", async (req, res) => {
//     const doctor = await exe1(
//         "SELECT * FROM doctors WHERE did=?",
//         [req.params.did]
//     );

//     const dept = await exe1("SELECT * FROM departments");

//     res.render("admin/doctors", {
//         doctor: doctor[0],
//         dept,
//         editMode: true
//     });
// });


// router.post("/doctor_update/:did", async (req, res) => {
//     try {
//         const did = req.params.did;

//         const {dname,dspecialty,doc_departmentId,dexperience,dfees,
//             drating,
//             demail,
//             dphone,
//             dgender,
//             dpassword,
//             oldimage
//         } = req.body;

//         let imageName = oldimage;

//         // Upload new image if selected
//         if (req.files && req.files.dimage) {
//             const img = req.files.dimage;
//             imageName = Date.now() + "_" + img.name;

//             const imagePath = path.join(
//                 __dirname,
//                 "../",
//                 "public/images",
//                 imageName
//             );

//             await img.mv(imagePath);

//             // Delete old image
//             // if (oldimage) {
//             //     const oldPath = path.join(
//             //         __dirname,
//             //         "../",
//             //         "public/images",
//             //         oldimage
//             //     );

//             //     if (fs.existsSync(oldPath)) {
//             //         fs.unlinkSync(oldPath);
//             //     }
//             // }
//         }

//         const sql = `
//             UPDATE doctors
//             SET
//                 dname=?,
//                 dspecialty=?,
//                 doc_departmentId=?,
//                 dexperience=?,
//                 dfees=?,
//                 drating=?,
//                 demail=?,
//                 dphone=?,
//                 dgender=?,
//                 dpassword=?,
//                 dimage=?
//             WHERE did=?
//         `;

//         await exe1(sql, [
//             dname,
//             dspecialty,
//             doc_departmentId,
//             dexperience,
//             dfees,
//             drating,
//             demail,
//             dphone,
//             dgender,
//             dpassword,
//             imageName,
//             did
//         ]);

       
//     res.render('admin/doctors', {
//         dept,
//         doctors,
//         doctor: data[0],
//         editMode: true
//     });
//     } catch (err) {
//       console.error(err);
// res.status(500).send(err.message);
//     }
// });


// ===================== Doctors List (Add Mode) =====================


router.get('/doctors', async (req, res) => {

    const dept = await exe1("SELECT * FROM departments");
    const doctors = await exe1("SELECT * FROM doctors");

    res.render("admin/doctors", {
        dept,
        doctors,
        doctor: null,
        editMode: false
    });

});


// ===================== Save Doctor =====================
router.post('/doctor_save', async (req, res) => {

    const {
        dname,
        dspecialty,
        doc_departmentId,
        dexperience,
        dfees,
        drating,
        demail,
        dphone,
        dgender,
        dpassword
    } = req.body;

    const img = req.files.dimage;

    const imageName = Date.now() + "_" + img.name;

    const imagePath = path.join(
        __dirname,
        "../",
        "public/images",
        imageName
    );

    await img.mv(imagePath);

    await exe1(
        `INSERT INTO doctors
        (dname,dspecialty,doc_departmentId,dexperience,dfees,drating,demail,dphone,dgender,dpassword,dimage)
        VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
        [
            dname,
            dspecialty,
            doc_departmentId,
            dexperience,
            dfees,
            drating,
            demail,
            dphone,
            dgender,
            dpassword,
            imageName
        ]
    );

    res.redirect("/admin/doctors");

});


// ===================== Edit Doctor =====================
router.get("/doctor_edit/:did", async (req, res) => {

    const dept = await exe1("SELECT * FROM departments");

    const doctors = await exe1("SELECT * FROM doctors");

    const data = await exe1(
        "SELECT * FROM doctors WHERE did=?",
        [req.params.did]
    );

    res.render("admin/doctors", {
        dept,
        doctors,
        doctor: data[0],
        editMode: true
    });

});


// ===================== Update Doctor =====================
router.post("/doctor_update/:did", async (req, res) => {

 console.log("UPDATE STARTED");

    try {

        const did = req.params.did;

        const {
            dname,
            dspecialty,
            doc_departmentId,
            dexperience,
            dfees,
            drating,
            demail,
            dphone,
            dgender,
            dpassword,
            oldimage
        } = req.body;

     let imageName = oldimage;

if (req.files && req.files.dimage) {

    let img = req.files.dimage;

    if (Array.isArray(img)) {
        img = img[0];
    }

    if (img.name) {

        imageName = Date.now() + "_" + img.name;

        const imagePath = path.join(
            __dirname,
            "../public/images",
            imageName
        );

        await img.mv(imagePath);
    }
}

        await exe1(
            `UPDATE doctors
             SET
                dname=?,
                dspecialty=?,
                doc_departmentId=?,
                dexperience=?,
                dfees=?,
                drating=?,
                demail=?,
                dphone=?,
                dgender=?,
                dpassword=?,
                dimage=?
             WHERE did=?`,
            [
                dname,
                dspecialty,
                doc_departmentId,
                dexperience,
                dfees,
                drating,
                demail,
                dphone,
                dgender,
                dpassword,
                imageName,
                did
            ]
        );

        res.redirect("/admin/doctors");

    } catch (err) {

        console.log(err);

        res.status(500).send(err.message);

    }

});


router.get("/doctor_delete/:did", async (req, res) => {
    const did = req.params.did;

    await exe1("DELETE FROM doctors WHERE did = ?", [did]);

    res.redirect("/admin/doctors");
});

// end doctor

router.get('/login',(req,res)=>{
    res.render('admin/login')
})

router.get('/medicines',(req,res)=>{
    res.render('admin/medicines')
})

router.get('/patients',(req,res)=>{
    res.render('admin/patients')
})

router.get('/reports',(req,res)=>{
    res.render('admin/reports')
})

router.get('/settings',(req,res)=>{
    res.render('admin/settings')
})

router.get('/treatments',async(req,res)=>{
    let dept = await exe1('select * from departments');
    let treatment =  await exe1 ('select * from treatments ');

    res.render('admin/treatments',{dept:dept, editTreatment: null, treatments:treatment})
})


router.post('/treatment_save', async (req, res) => {

    let { tname, tdepartment, tduration, tprice, tdesc } = req.body;

    let img = req.files.timage;
    let imgName = Date.now()+ img.name;

    let imgPath = path.join(__dirname, '..', '/public/images', imgName);

    img.mv(imgPath, async (err) => {
                let sql = 'insert into treatments (tname, tdepartment, tduration, tprice, tdesc, timage)  VALUES (?, ?, ?, ?, ?, ?)';

       let data =  await exe1(sql, [tname,tdepartment,tduration,tprice,tdesc,imgName]);

        res.redirect('/admin/treatments');
    });

});


router.get('/treatment_edit/:id', async (req, res) => {

    let id = req.params.id;

    let treatments = await exe1("select * from treatments");
    let dept = await exe1("select * from departments");

    let data = await exe1("select * from treatments WHERE tid=?",[id]);

    res.render("admin/treatments", { treatments,dept,editTreatment: data[0]});

});


router.post('/treatment_update/:id', async (req, res) => {

    let id = req.params.id;

    let { tname, tdepartment, tduration, tprice, tdesc } = req.body;

    let sql;

    if (req.files && req.files.timage) {

        let img = req.files.timage;
        let imgName = Date.now() + "_" + img.name;

        let imgPath = path.join(__dirname, "..", "/public/images", imgName);

        img.mv(imgPath);

        sql = `
        UPDATE treatments
        SET
        tname=?,
        tdepartment=?,
        tduration=?,
        tprice=?,
        tdesc=?,
        timage=?
        WHERE tid=?
        `;

        await exe1(sql, [
            tname,
            tdepartment,
            tduration,
            tprice,
            tdesc,
            imgName,
            id
        ]);

    } else {

        sql = `
        UPDATE treatments
        SET
        tname=?,
        tdepartment=?,
        tduration=?,
        tprice=?,
        tdesc=?
        WHERE tid=?
        `;

        await exe1(sql, [
            tname,
            tdepartment,
            tduration,
            tprice,
            tdesc,
            id
        ]);
    }

    res.redirect("/admin/treatments");

});



router.get("/treatment_delete/:id", async (req, res) => {

    let id = req.params.id;

    // Get treatment details
    let data = await exe1(
        "SELECT * FROM treatments WHERE tid = ?",
        [id]
    );

    if (data.length > 0) {

        let imageName = data[0].timage;

        // Delete image from uploads folder
        let imagePath = path.join(__dirname, "..", "/public/images", imageName);

        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
        }

        // Delete database record
        await exe1(
            "DELETE FROM treatments WHERE tid = ?",
            [id]
        );
    }

    res.redirect("/admin/treatments");
});

module.exports = router