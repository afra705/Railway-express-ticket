import { randomBytes } from "node:crypto";
import { Router } from "express";
import paymentController from "./payment.controller.ts";
import bookingService from "../booking/booking.service.ts";
import { BOOKING_STATUS_PAID } from "../booking/booking.model.ts";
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
        // SSLCommerz echoes value_a back in the success callback.
        value_a: bookingId,
        success_url:`${process.env.SERVER_HOST_URL}/api/v1/payments/success`,
        fail_url: `${process.env.SERVER_HOST_URL}/api/v1/payments/failure`,
        cancel_url: 'http://localhost:3000/payments/cancel',
        ipn_url: `${process.env.SERVER_HOST_URL}/ipn`,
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
    const { val_id, value_a: bookingId } = req.body ?? {};

    const successUrl = `${process.env.CLIENT_HOST_URL}/payment/success`;
    const failureUrl = `${process.env.CLIENT_HOST_URL}/payment/failure`;

    if (typeof val_id !== 'string' || typeof bookingId !== 'string') {
        res.redirect(failureUrl);
        return;
    }

    try {
        const validationRes = await getSSLZc().validate({ val_id });
        const isValid = validationRes?.status === 'VALID' || validationRes?.status === 'VALIDATED';

        if (!isValid) {
            res.redirect(failureUrl);
            return;
        }

        const updated = await bookingService.updateBookingStatus(
            bookingId,
            BOOKING_STATUS_PAID
        );

        res.redirect(updated ? successUrl : failureUrl);
    } catch (error) {
        console.error('Could not validate payment:', error);
        res.redirect(failureUrl);
    }
})

paymentRouter.post('/ipn', async (req, res) => {
  console.log("IPN Notification:", req.body);

  res.status(200).send({
    success: true,
    message: "IPN received"
  });
});