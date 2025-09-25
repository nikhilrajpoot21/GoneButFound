const app = require('./app');

PORT = process.env.PORT || 5000;
app.listen(PORT,()=>{
    console.log("server is running ")
})