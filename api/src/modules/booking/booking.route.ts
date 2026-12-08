import { Router } from "express";

import bookingController from "./booking.controller.ts";
import { getBookingCollection } from "./booking.model.ts";

export const bookingRouter = Router();

bookingRouter.post("/", bookingController.createBooking);

bookingRouter.get("/train/:trainId", bookingController.getBookingsByTrainId);

// Get all bookings
bookingRouter.get("/agg", async (req, res) => {
  // const pipeline= [
  //   // {
  //   //   $match:{
  //   //     status: 'paid'
  //   //   }
  //   // },
  //   {
  //     $sort:{

  //         quantity:-1
  //     }
  //   },
  //   {
  //     $skip:3
  //   },
  //   {
  //     $limit:4
  //   },
  //   {
  //     $project:{
  //       status:  1,
  //       createdAt: 1,
  //       quantity:1
  //     }
  //   }
  // ]

  // const pipeline=[
  //   {
  //     $group:{
  //       _id: '$status',
  //       totalBookings:{
  //         $sum:1
  //       },
  //       totalPassengers:{
  //         $sum: '$quantity'
  //       }
  //     }
  //   },
  // ]

  // const pipeline=[
  //   {
  //     $lookup:{
  //       from: 'users',
  //       localField: 'userId',
  //       foreignField: '_id',
  //       as: 'user'
  //     }
  //   }
  // ]

  const pipeline = [
    {
      $addFields: {
        userObjectId: {
          $toObjectId: "userId",
        },
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "userObjectId",
        foreignField: '_id',
        as: "user",
      },
    },
  ];

  const result = await getBookingCollection().aggregate(pipeline).toArray();

  res.status(200).json({
    success: true,
    message: "All bookings retrieved successfully",
    data: result,
  });
});

// Get booking by ID
bookingRouter.get("/:bookingId", bookingController.getBookingById);
