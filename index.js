
require("dotenv").config()
const express=require("express")
const app=express()
const PORT=process.env.PORT || 6000
const cors=require("cors")
app.use(cors())
app.use(express.json())
app.get("/", (req,res)=>{
    res.send("hellow express")
})
const { jwtVerify, createRemoteJWKSet } = require("jose-cjs")

const JWKS = createRemoteJWKSet(
  new URL(`${process.env.URL}/api/auth/jwks`)
)
const verifyToken= async (req,res,next) =>{
  const authHeaders=req?.headers.authorization

   if(!authHeaders){
    return res.status(401).json({message:"Unauthorized"})
   }
  const token=authHeaders.split(" ")[1]
  //  return res.status(401).json({message:"Unauthorized"})
  console.log("token",token)


 try{
   const {payload}= jwtVerify(token,JWKS)
     console.log("payload",payload)
     next()
 }catch(error){
     return res.status(403).json({message:"Forbidden"})
 }
}  
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');


const uri =process.env.MONGODB_URI
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {

    // await client.connect();

    const db=client.db("wanderlust")
    const destinationsCollection=db.collection("destinations")
    const bookingCollection=db.collection("booking")
       app.get("/destinations", async (req,res)=>{
        const result = await destinationsCollection.find().toArray()
        res.send(result)
       })
      app.get("/destinations/:id", verifyToken ,async(req,res)=>{
        const id=req.params.id
        const query= {
             _id:new ObjectId(id)
        }

        const result=await destinationsCollection.findOne(query)
        res.send(result)
      })

    app.patch("/destinations/:id", async(req,res)=>{
      const {id}=req.params
      const updateData=req.body
      const result=await destinationsCollection.updateOne({_id:new ObjectId(id)},{
        $set:updateData
      })
     await res.send(result)
    })

    app.post("/destinations", verifyToken,async(req,res)=>{
      const destinations=req.body

  
      console.log(destinations)
      const result=await destinationsCollection.insertOne(destinations)
      res.send(result)
    
  
    })


    app.post("/bookings", verifyToken, async(req,res)=>{
      const bookings=req.body

      const result = await bookingCollection.insertOne(bookings)
      res.send(result)
    })


    app.get("/bookings/:userId", verifyToken,  async(req,res)=>{
      const {userId}=req.params
      const result=await bookingCollection.find({userId:userId}).toArray()
       res.send(result)
  
    })

    app.delete("/bookings/:bookingId", verifyToken, async(req,res)=>{
      const {bookingId}=req.params
      const result=await bookingCollection.deleteOne({_id:new ObjectId(bookingId)})
   res.send(result)
    
    })

    app.delete("/destinations/:id", async(req,res)=>{
      const {id}=req.params
      const result =await destinationsCollection.deleteOne({_id:new ObjectId(id)})
      res.send(result)
    })


    app.get("/featured", async (req, res) =>{
      const result=await destinationsCollection.find().limit(4).toArray()
      res.send(result)
    })

    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
   
  }
}
run().catch(console.dir);


app.listen(PORT, ()=>{
    console.log(`Surver is running successfully in ${PORT}`)
})