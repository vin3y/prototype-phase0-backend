import express,  { Application, Request, Response } from "express";


const app:Application = express();
const PORT:number = 8080;


app.use(express.json());

app.use("/", (req: Request, res: Response)=>{
    res.json({message : "Hello word"});
})


app.listen(PORT, ()=>{
    console.log(`Server is running on port ${PORT}`);
})