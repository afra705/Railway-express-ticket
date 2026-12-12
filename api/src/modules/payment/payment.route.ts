import { randomBytes } from "node:crypto";
import { Router } from "express";
import paymentController from "./payment.controller.ts";
import paymentService from "./payment.service.ts";
import bookingService from "../booking/booking.service.ts";
import { BOOKING_STATUS_PAID } from "../booking/booking.model.ts";
import {
  requireAdmin,
  requireSession,
  type SessionUser,
} from "../../middleware/session.ts";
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

// Payment records are admin-only (FR-PAY-5).
paymentRouter.get('/', requireSession, requireAdmin, paymentController.getAllPayments)

// Payment may only be started from a signed-in session (FR-PAY-6).
paymentRouter.post('/init', requireSession, async (req, res)=>{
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

        const user = res.locals.sessionUser as SessionUser;
        const ownsBooking =
            booking.ownerEmail.trim().toLowerCase() ===
            user.email.trim().toLowerCase();

        // Admin may start a payment for oversight; everyone else only for
        // their own booking. A passenger never pays for a stranger's booking.
        if (user.role !== 'admin' && !ownsBooking) {
            res.status(403).send({
                success: false,
                message: 'This booking does not belong to your account.',
            });
            return;
        }

        if (booking.status === BOOKING_STATUS_PAID) {
            res.status(409).send({
                success: false,
                message: 'This booking is already paid.',
            });
            return;
        }

        const tranId = generateTransactionId()

        const data = {
        total_amount: booking.totalAmount,
        currency: 'BDT',
        tran_id: tranId,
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

  // Bind the gateway transaction to this booking and amount before the user
  // can reach the gateway. The success callback looks this record up by
  // tran_id instead of trusting the echoed booking id.
  await paymentService.createPaymentIntent({
    bookingId,
    providerTransactionId: tranId,
    amountTaka: booking.totalAmount,
  });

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
    const { val_id, value_a, tran_id } = req.body ?? {};

    const successUrl = `${process.env.CLIENT_HOST_URL}/payment/success`;
    const failureUrl = `${process.env.CLIENT_HOST_URL}/payment/failure`;

    if (
        typeof val_id !== 'string' ||
        !val_id ||
        typeof tran_id !== 'string' ||
        !tran_id
    ) {
        res.redirect(failureUrl);
        return;
    }

    try {
        // Look up the attempt created at init. The echoed value_a is not the
        // source of truth; it may only agree with the stored booking id.
        const intent = await paymentService.getPaymentIntent(tran_id);

        if (!intent) {
            res.redirect(failureUrl);
            return;
        }

        const bookingId = String(intent.bookingId);

        if (typeof value_a === 'string' && value_a !== bookingId) {
            res.redirect(failureUrl);
            return;
        }

        const validationRes = await getSSLZc().validate({ val_id });
        const isValid = validationRes?.status === 'VALID' || validationRes?.status === 'VALIDATED';

        if (!isValid || validationRes?.tran_id !== tran_id) {
            res.redirect(failureUrl);
            return;
        }

        const validatedAmount = Number(validationRes?.amount);
        const expectedMinor = Number(intent.amountMinor.toString());
        const validatedMinor = Math.round(validatedAmount * 100);

        if (
            !Number.isFinite(validatedAmount) ||
            validatedMinor !== expectedMinor ||
            validationRes?.currency !== 'BDT'
        ) {
            res.redirect(failureUrl);
            return;
        }

        if (intent.status === 'SUCCEEDED') {
            // A repeated callback for the same payment is harmless.
            res.redirect(
                intent.providerValidationId === val_id ? successUrl : failureUrl
            );
            return;
        }

        const updated = await bookingService.updateBookingStatus(
            bookingId,
            BOOKING_STATUS_PAID
        );

        if (!updated) {
            res.redirect(failureUrl);
            return;
        }

        await paymentService.completePaymentIntent({
            providerTransactionId: tran_id,
            providerValidationId: val_id,
        });

        // Recording must not undo a validated payment: the booking stays paid
        // even if this write fails, and the error is logged for admin.
        await paymentService
            .recordPayment({
                bookingId,
                providerTransactionId: tran_id,
                providerValidationId: val_id,
                amountTaka: validatedAmount,
            })
            .catch((error) => {
                console.error('Could not record the payment:', error);
            });

        res.redirect(successUrl);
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