const bcrypt = require('bcrypt');
const cors = require('cors');
const express = require('express');
const {Pool} = require('pg'); //database connection

const pool = new Pool({
    user : 'postgres',
    host : 'localhost',
    database : 'MyDatabase',
    password : 'Gates03#',
    port : 5432
});
pool.connect();
 const app = express();
 app.use(cors()); 
 app.use(express.json());


 /* ---------------------------Exhibition data ----------------------------------------*/

 //Merging
 //Add Exhibition
//assigning artworks to exhibition
app.post('/PepsArts/Exhibitions/Add/:exhibition_id',async (req,res)=>{
 const exhibition_id = parseInt(req.params.exhibition_id, 10);
    const { artworkIds } = req.body;

    if (!Array.isArray(artworkIds) || artworkIds.length === 0) {
        return res.status(400).json({
            success: false,
            message: 'ids must be a non-empty array'
        });
    }

    try {
        for (const artId of artworkIds) {
            await pool.query(
                'INSERT INTO exhibitions_artworks (exhibition_id, artwork_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
                [exhibition_id, artId]
            );
        }

        res.status(200).json({ success: true, message: 'Artpieces assigned successfully' });
    } catch (error) {
        console.error("Database / server error", error);
        res.status(500).json({ success: false, message: 'Server error for assigning artpieces' });
    }

    /**const exhibition_id= parseInt(req.params.exhibition_id, 10);
    const {artworkIds }= req.body;
    if(!Array.isArray(artworkIds) || artworkIds.length===0)
    return res.status(400).json({
     success : false,
        message : 'ids must be a none-empty array'
    })
    try{
        for(const artId of artworkIds)
        {
            await  pool.query('Insert INTO exhibitions_artworks (exhibition_id,artwork_id) values ($1,$2) ON CONFLICT DO NOTHING', [exhibition_id, artId]);
            res.status(200).json( {success: true,  message : 'Artpieces Assigned successfully'});
        }
        
    
    
    }catch(Error)
    {
        res.status(500).json( {success: false, message: 'Server error for assigning arpieces'});
        console.error("database / server error", Error);
    }*/
    
    });

    app.get('/PepsArts/ExhibitionsWithArtPieces', async (req, res) => {
    try {
        const query = `
            SELECT 
                e.id AS exhibition_id,
                e.name,
                e.startdate,
                e.enddate,
                e.description,
                e.status,
                a.id AS artpiece_id,
                a.title,
                a.description AS art_description,
                a.estimatedvalue
            FROM exhibitions e
            LEFT JOIN artpieces a ON e.id = a.exhibition_id
            ORDER BY e.id;
        `;

        const result = await pool.query(query);

        // Group artpieces under their exhibitions
        const exhibitions = {};

        result.rows.forEach(row => {
            const id = row.exhibition_id;

            if (!exhibitions[id]) {
                exhibitions[id] = {
                    id: id,
                    name: row.name,
                    startDate: row.startdate,
                    endDate: row.enddate,
                    description: row.description,
                    status: row.status,
                    artworks: []
                };
            }

            if (row.artpiece_id) {
                exhibitions[id].artworks.push({
                    id: row.artpiece_id,
                    title: row.title,
                    description: row.art_description,
                    estimatedValue: row.estimatedvalue
                });
            }
        });

        res.status(200).json(Object.values(exhibitions));
    } catch (error) {
        console.error("Error:", error.message);
        res.status(500).send("Failed to fetch exhibitions.");
    }
});

    //create Exhibition

    app.post('/PepsArts/Exhibitions/Create', async (req, res) => {


       const { Name, Description, StartDate, EndDate, Status, User_Id } = req.body;

    try {
        const result = await pool.query(
            `INSERT INTO Exhibition (name, description, startDate, endDate, status, user_Id)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
            [Name, Description, StartDate, EndDate, Status, User_Id]
        );

        const exhibitionId = result.rows[0].id;
        res.status(200).json({ success: true, exhibitionId });
    } catch (error) {
        console.error("Error creating exhibition:", error);
        res.status(500).json({ success: false });
    }
        /**const { Name, Description, StartDate, EndDate, Status, User_Id } = req.body;
      
        try {
          const result = await pool.query(
            `INSERT INTO Exhibition (name, description, startDate, endDate, status, user_Id)
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
            [Name, Description, StartDate, EndDate, Status, User_Id]
          );
      
          const exhibitionId = result.rows[0].id;
          res.status(200).json({ success: true, exhibitionId });
        } catch (error) {
          console.error("Error creating exhibition:", error);
          res.status(500).json({ success: false });
        }*/
      });
      
 //get exhibitions
 app.get('/PepsArts/Exhibitions', async (req,res) =>{

    try{
        const result = await pool.query('Select * From Exhibition');
        res.status(200).send(result.rows); // sending all the rows from table

    }catch(error)
    {
        res.status(500).send("error getting Exhibitions"); // sending all the rows from table
        console.error("error with server!");
    }
 });

//get a single exhibition

app.get('/PepsArts/Exhibitions/:id', async (req, res) => {
  const exhibitionId = parseInt(req.params.id, 10);

  try {
    const result = await pool.query('SELECT * FROM Exhibition WHERE id = $1', [exhibitionId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Exhibition not found' });
    }

    res.status(200).json({ success: true, exhibition: result.rows[0] });
  } catch (error) {
    console.error('Error fetching exhibition:', error.message);
    res.status(500).json({ success: false, message: 'Server error while retrieving exhibition' });
  }
});

 //edit exhibition
 app.put('/PepsArts/Exhibitions/:id', async (req,res)=>{
    const Id = req.params.id;
    const {Name,Status,StartDate,EndDate,Description,User_Id}= req.body;
try{
    const result = await pool.query('UPDATE Exhibition SET name=$1, status=$2, description=$3, startDate=$4, endDate=$5, user_Id =$5 where id=$6',[Name,Status,StartDate,EndDate,Description,User_Id,Id]);

}catch(Error)
{
    res.status(500).send("error adding Exhibition"); // sending all the rows from table
    console.error("error with server!");
}

 }); 

 //delete a Exhibition
 app.delete('/PepsArts/Exhibitions/:id', async (req, res) => {
    const resourceId = req.params.id;
  
    try {
      const result = await pool.query('DELETE FROM Exhibition WHERE id = $1', [resourceId]);
  
      if (result.rowCount === 0) {
        return res.status(404).json({ message: 'Exhibition not found' });
      }
  
      res.status(200).json({ message: 'Exhibition deleted successfully' });
    } catch (err) {
      console.error('Error deleting resource:', err);
      res.status(500).json({ message: 'Server error' });
    }
  });


  //Add Registration for Exhibition

app.post('/PepsArts/Exhibitions/Register/:id', async (req,res)=>{
    const Ex_Id = parseInt(req.params.id,10);
 const {User_Id,RegistrationDate,NumberOfAttendees}= req.body;

 try{
    var result = await pool.query('Select * From Exhibition_Registration where user_id =$1 And exhibition_Id = $2',[Ex_Id,User_Id]);
     if(result.rows.rowCount > 0)
     {
res.send("User Already registered!");
     }
var reg = await pool.query('Insert INTO Exhibition_Registation (exhibition_id, user_id, registration_date, number_of_attendees) values ($1,$2,$3,$4)',[Ex_Id,User_Id,RegistrationDate,NumberOfAttendees]);
      res.status(200).send({ message : "User Successfully Registered" , user : reg.rows[0]});
 } catch(error)
 {
    res.status(500).json("Server error Please try again..");
    console.error("Server error Please try again..");

 }





});

//Getting all Visitor registrations(View all registrations)
app.get('/PepsArts/Exhibitions/Registrations', async (req,res) =>{

    try{
        const result = await pool.query('Select * From Exhibition_Registration');
        res.status(200).send(result.rows); // sending all the rows from table

    }catch(error)
    {
        res.status(500).send("error getting Users"); // sending all the rows from table
        console.error("error with server!");
    }
 });

 /* ---------------------------Artist data ----------------------------------------*/
 
 // Add Artist

 //Get all Artists

 app.get('/PepsArts/Artists', async (req,res) =>{

    try{
        const result = await pool.query('Select * From Artist ');
        res.status(201).send(result.rows); // sending all the rows from table
        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Artists not found' });
          }
    }catch(error)
    {
        res.status(500).send("error getting Artists"); // sending all the rows from table
        console.error("error with server!");
    }
 });
 

 //Update Artist
 
 app.put('/PepsArts/Artists/:id', async (req,res)=>{
    const Id = req.params.id;
    const {Name,Surname,Biography,Email,PhoneNumber,Country,City,DateCreated}= req.body;
try{
    const result = await pool.query('UPDATE Artist SET name=$1, surname=$2, biography=$3, email=$4, phoneNumber=$5, country =$5,  city=$6, dateCreated =$7 where id=$8',[Name,Surname,Biography,Email,PhoneNumber,Country,City,DateCreated,Id]);
     res.status(201).send(req.rows[0]);

     if (result.rowCount === 0) {
        return res.status(404).json({ message: 'Artist not found' });
      }

}catch(Error)
{
    res.status(500).send("error adding Exhibition"); // sending all the rows from table
    console.error("error with server!");
}

 }); 


 //get single Artist
 app.get('/PepsArts/Artists/:id', async (req,res) =>{
    const Id = req.params.id;
      try{
          const result = await pool.query('Select * From Artist where id=$1',[Id]);
          res.status(201).send(result.rows[0]); // sending all the rows from table

          if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Artist not found' });
          }
  
      }catch(error)
      {
          res.status(500).send("error getting Artist"); // sending all the rows from table
          console.error("error with server!");
      }
   });
 
 //delete a Artist
 app.delete('/PepsArts/Artist/:id', async (req, res) => {
    const resourceId = req.params.id;
  
    try {
      const result = await pool.query('DELETE FROM Artist WHERE id = $1', [resourceId]);
  
      if (result.rowCount === 0) {
        return res.status(404).json({ message: 'Artist not found' });
      }
  
      res.status(200).json({ message: 'Artist deleted successfully' });
    } catch (err) {
      console.error('Error deleting resource:', err);
      res.status(500).json({ message: 'Server error' });
    }
  });

/* ---------------------------Art Piece data ----------------------------------------*/

// Add Art Piece

app.post('/PepsArts/ArtPieces', async (req, res) => {

  const {
    Title,
    Description,
    EstimatedValue,
    Status,
    ImgPath,
    DateCreated,
    Artist_Id
  } = req.body;

  if (!Title || Title.trim() === "") {
    return res.status(400).json({ success: false, message: "Title is required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO ArtPiece (title, description, estimated_value, status, image_path, date_created, artist_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [Title, Description, EstimatedValue, Status, ImgPath, DateCreated, Artist_Id]
    );

    res.status(201).json({ success: true, artPiece: result.rows[0] });
  } catch (error) {
    console.error("Error adding ArtPiece:", error);
    res.status(500).json({ success: false, message: 'Server error while creating ArtPiece' });
  }
 /* const {
    Title,
    Description,
    EstimatedValue,
    Status,
    ImgPath,       // Make sure this matches your DB column name
    DateCreated,
    Artist_Id
  } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO ArtPiece (title, description, estimated_value, status, image_path, date_created, artist_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [Title, Description, EstimatedValue, Status, ImgPath, DateCreated, Artist_Id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'ArtPiece not created' });
    }

    res.status(201).json({ success: true, artPiece: result.rows[0] });
  } catch (error) {
    console.error("Error adding ArtPiece:", error);
    res.status(500).json({ success: false, message: 'Server error while creating ArtPiece' });
  }*/
});

//Update Art Piece

 
app.put('/PepsArts/ArtPieces/:id', async (req,res)=>{
    const Id = req.params.Id;
    const {Title,Description,EstimatedValue,Status,ImgPath,DateCreated,Artist_Id}= req.body;
try{
    const result = await pool.query('UPDATE ArtPiece SET title=$1, description=$2, estimatedValue=$3, status=$4, imgPath=$5, dateCreated =$6 , artist_id=$7 where id=$8',[Title,Description,EstimatedValue,Status,ImgPath,DateCreated,Artist_Id,Id]);
     res.status(200).send(req.rows[0]);

     if (result.rowCount === 0) {
        return res.status(400).json({ message: 'ArtPiece not found' });
      }

}catch(Error)
{
    res.status(500).send("error adding ArtPiece"); // sending all the rows from table
    console.error("error with server!");
}

 }); 


 //get single Art Piece
 app.get('/PepsArts/ArtPieces/:id', async (req,res) =>{
    const Id = req.params.Id;
      try{
          const result = await pool.query('Select * From ArtPiece where id=$1',[Id]);
          res.status(201).send(result.rows[0]); // sending all the rows from table

          if (result.rowCount === 0) {
            return res.status(404).json({ message: 'ArtPiece not found' });
          }
  
      }catch(error)
      {
          res.status(500).send("error getting ArtPiece"); // sending all the rows from table
          console.error("error with server!");
      }
   });




//Delete and Art Piece
  app.delete('/PepsArts/ArtPiece/:id', async (req, res) => {
    const resourceId = req.params.id;
  
    try {
      const result = await pool.query('DELETE FROM ArtPiece WHERE id = $1', [resourceId]);
  
      if (result.rowCount === 0) {
        return res.status(404).json({ message: 'ArtPiece not found' });
      }
  
      res.status(200).json({ message: 'Art Piece deleted successfully' });
    } catch (err) {
      console.error('Error deleting resource:', err);
      res.status(500).json({ message: 'Server error' });
    }
  });

 //get art pieces
 app.get('/PepsArts/ArtPieces', async (req,res) =>{

    try{
        const result = await pool.query('Select * From ArtPiece');
        res.status(200).send(result.rows); // sending all the rows from table
        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Art pieces not found' });
          }
    }catch(error)
    {
        res.status(500).send("error getting ArtPieces"); // sending all the rows from table
        console.error("error with server!");
    }
 });

 

 /* ---------------------------User data ----------------------------------------*/

 app.get('/PepsArts/Users', async (req,res) =>{

    try{
        const result = await pool.query('Select * From Users');
        res.status(200).send(result.rows); // sending all the rows from table

    }catch(error)
    {
        res.status(500).send("error getting Users"); // sending all the rows from table
        console.error("error with server!");
    }
 });

 // handles user login
 app.post('/PepsArts/Login', async (req,res)=>{
const {Email,Password}= req.body;
try{
    const result = await pool.query('Select * from Users where email = $1 ',[Email]);
    const User = result.rows[0];
    if(User && await bcrypt.compare(Password, User.Password))
    {
        res.status(200).send({ message : "Successfully Logged in",
    Role : User.Role,
Name : User.Name});
    }
    else{
        res.status(400).send("Login not Successfully, wrong Password or Email");
    }

}catch(error)
{
    res.status(500).json("Server error Please try again..");
    console.error("Server error Please try again..");
}
});


// adding




//Normal User registration
app.post('/PepsArts/Register', async (req,res)=>{
    const {FirstName,LastName,Gender,Age,Email,Password,PhoneNumber,Role,DateCreated}= req.body;
   
    try{
       var result = await pool.query('Select * From User where email = $1 ',[Email]);
        if(result.rows.rowCount > 0)
        {
   res.send("User Already registered!");
        }

        //hashing the password for security
        const hashPassword = await bcrypt.hash(Password,10);
   var reg = await pool.query('Insert INTO Register(firstName,lastName,gender,age,email,password,phoneNumber,role,dateCreated) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) Returning *',[FirstName,LastName,Gender,Age,Email,hashPassword,PhoneNumber,Role,DateCreated]);
         res.status(201).send({ message : "User Successfully Registered" , user : reg.rows[0]});
    } catch(error)
    {
       res.status(500).json("Server error Please try again..");
       console.error("Server error Please try again..");
   
    }
   
   
   
   
   
   });


/* ---------------------------Status for Exhibition and Art Piece data ----------------------------------------*/



//Updating Status for Exhibition
app.put('/PepsArts/Exhibition/Status/:id', async (req,res)=>{
    const Id = req.params.Id;
    const {Status}= req.body;
try{
    const result = await pool.query('UPDATE ArtPiece SET Status=$1 where Id=$2',[Status,Id]);
    if (result.rowCount === 0) {
        return res.status(404).json({ message: 'Exhibition not found and failed to update status' });
      }
}catch(Error)
{
    res.status(500).send("error updating Exhibition"); // sending all the rows from table
    console.error("error with server!");
}

 }); 

//Updating Status for ArtPiece
app.put('/PepsArts/ArtPiece/Status/:id', async (req,res)=>{
    const Id = req.params.Id;
    const {Status}= req.body;
try{
    const result = await pool.query('UPDATE ArtPiece SET Status=$1 where Id=$2',[Status,Id]);
    if (result.rowCount === 0) {
        return res.status(404).json({ message: 'ArtPiece not found and failed to update status' });
      }
}catch(Error)
{
    res.status(500).send("error adding ArtPiece"); // sending all the rows from table
    console.error("error with server!");
}

 }); 


 /* ---------------------------Reports data for management ----------------------------------------*/

//get Popular Exhibition reports
app.get('/PepsArts/Reports/PopularExhibitions', async (req,res) =>{

    try{
        const result = await pool.query('Select Exhibition.Id, Exhibition.Name, SUM(Exhibition_Register.NumberOfAttendees) As Total_Attendees From Exhibition_Registration  JOIN Exhibition On Exhibition_Register.Exhibition_Id = Exhibition.Id Group By Exhibition.Id, Exhibition.Name, Order By Total_Attendees DESC');
        res.status(200).send(result.rows); // sending all the rows from table
        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Popular Exhibitions not found' });
          }
    }catch(error)
    {
        res.status(500).send("error getting Popular Exhibitions"); // sending all the rows from table
        console.error("error with server!");
    }
 });

 //get Visitor Demographics reports
app.get('/PepsArts/Reports/VisitorDemographics', async (req,res) =>{

    try{
        const result = await pool.query('Select User.Gender, Count(*) As Total_Visitors, AVG(User.Age) As Average_Age From Exhibition_Register JOIN User On Exhibition_Register.User_Id = User.Id Group By User.Gender');
        res.status(200).send(result.rows); // sending all the rows from table
        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'Visitor demographic report not found' });
          }
    }catch(error)
    {
        res.status(500).send("error Visitor demographic report not found"); // sending all the rows from table
        console.error("error with server!");
    }
 });

 //get ArtPiece Display reports
app.get('/PepsArts/Reports/ArtPieceDisplay', async (req,res) =>{

    try{
        const result = await pool.query('Select Id, Title, Status from ArtPiece where Status = "Available" ');
        res.status(200).send(result.rows); // sending all the rows from table
        if (result.rowCount === 0) {
            return res.status(404).json({ message: 'ArtPieces  not found' });
          }
    }catch(error)
    {
        res.status(500).send("error getting ArtPieces"); // sending all the rows from table
        console.error("error with server!");
    }
 });






 // listening for requests
 const Port = 2025;
 app.listen(Port,()=>{
console.log('Peps Arts  Server Listening to port http://localhost:${{Port}}');

 });