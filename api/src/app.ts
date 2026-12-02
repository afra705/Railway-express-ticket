import cors from 'cors';
import express, { type Express, type Request, type Response } from 'express';
import router from './routes/index.ts';


const app: Express = express();

app.use(cors());
app.use(express.json());
app.use('/api/v1', router)




app.get('/', (req: Request, res: Response) => {
  res.send('Hello World!afra');
});
export default app
// app.listen(5000);