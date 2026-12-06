import { randomBytes } from "node:crypto";
import { Router } from "express";
import paymentController from "./payment.controller.ts";
import bookingService from "../booking/booking.service.ts";
import SSLCommerzPayment from 'sslcommerz-lts'
interface SSLCommerzResponse {
  GatewayPageURL: string;
}

const getSSLZc = ()=>{
     const sslcz = new SSLCommerzPayment(
        process.env.SSLCOMMERZ_STORE_ID,
        process.env.SSLCOMMERZ_STORE_PASS, 
        process.env.SSLCOMMERZ_STORE_IS_LIVE === 'true');

        return sslcz
}


/** Unique per init call; SSLCommerz accepts up to 30 characters. */
const generateTransactionId = () =>
    `RET-${Date.now()}-${randomBytes(4).toString("hex").toUpperCase()}`;

export const paymentRouter = Router();

paymentRouter.get('/', paymentController.getAllPayments)
paymentRouter.post('/init', async (req, res)=>{
    const bookingId = typeof req.body?.bookingId === 'string' ? req.body.bookingId : '';

    if (!bookingId) {
        res.status(400).send({ success: false, message: 'bookingId is required.' });
        return;
    }

    try {
        const booking = await bookingService.getBookingById(bookingId);

        if (!booking) {
            res.status(404).send({ success: false, message: 'Booking not found.' });
            return;
        }

        const data = {
        total_amount: booking.totalAmount,
        currency: 'BDT',
        tran_id: generateTransactionId(),
        success_url:`${process.env.SERVER_HOST_URL}/api/v1/payments/success`,
        fail_url: `${process.env.SERVER_HOST_URL}/api/v1/payments/failure`,
        cancel_url: 'http://localhost:3000/payment/cancel',
        ipn_url: 'http://localhost:3000/ipn',
        shipping_method: 'Courier',
        product_name: 'Computer.',
        product_category: 'Electronic',
        product_profile: 'general',
        cus_name: 'Customer Name',
        cus_email: 'customer@example.com',
        cus_add1: 'Dhaka',
        cus_add2: 'Dhaka',
        cus_city: 'Dhaka',
        cus_state: 'Dhaka',
        cus_postcode: '1000',
        cus_country: 'Bangladesh',
        cus_phone: '01711111111',
        cus_fax: '01711111111',
        ship_name: 'Customer Name',
        ship_add1: 'Dhaka',
        ship_add2: 'Dhaka',
        ship_city: 'Dhaka',
        ship_state: 'Dhaka',
        ship_postcode: 1000,
        ship_country: 'Bangladesh',
    };
    


  const apiResponse: SSLCommerzResponse = await getSSLZc().init(data);
  const GatewayPageURL = apiResponse.GatewayPageURL;

  res.send({
    success: true,
    url: GatewayPageURL,
  });

  console.log("Redirecting to: ", GatewayPageURL);
    } catch (error) {
        console.error("Could not start payment:", error);
        res.status(500).send({ success: false, message: 'Could not start payment.' });
    }
})

//'http://localhost:3000/payment/success'

paymentRouter.post('/success', async(req,res)=>{
//   console.log('sucess on server body', req.body);
    const {tran_id,val_id} = req.body;

    const validationData = {
        val_id
    }

const validationRes = await getSSLZc().validate(validationData)
console.log('after validation', validationRes);

  if(validationRes.status === 'VALID' || validationRes.status === 'VALIDED'){
    // payment status update
  }
         

  res.redirect(`${process.env.CLIENT_HOST_URL}/payment/success`)
})