import app from './app.js';
import connectDB from './app/config/db.js';


const PORT = process.env.EXPRESS_PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Express running on port ${PORT}`);
  });
});
