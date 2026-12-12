import { Router } from "express";

import bookingController from "./booking.controller.ts";
import { getBookingCollection } from "./booking.model.ts";
import { requireAdmin, requireSession, requireStaff } from "../../middleware/session.ts";

export const bookingRouter = Router();

bookingRouter.post("/", requireSession, bookingController.createBooking);

bookingRouter.get("/train/:trainId", requireSession, requireStaff, bookingController.getBookingsByTrainId);

// Get all bookings
bookingRouter.get("/agg", requireSession, requireAdmin, async (req, res) => {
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
      trainObjectId: {
        $toObjectId: "$trainId",
      },
    },
  },
  {
    $lookup: {
      from: "trains",
      localField: "trainObjectId",
      foreignField: "_id",
      as: "train",
    },
  },
  {
    $unwind: "$train",
  },
  {
    $project: {
      trainObjectId:1,
      _id: 1,
      reference: 1,
      status: 1,
      trainId: 1,
      trainName: 1,
      trainNumber: 1,
      from: 1,
      to: 1,
      date: 1,
      departureTime: 1,
      arrivalTime: 1,
      classKey: 1,
      coach: 1,
      seatNumbers: 1,
      quantity: 1,
      farePerPassenger: 1,
      totalAmount: 1,
      train: 1,
      passengers: 1,
      contact: 1,
      createdAt: 1,
      updatedAt: 1,
    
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
bookingRouter.get("/:bookingId", requireSession, bookingController.getBookingById);
