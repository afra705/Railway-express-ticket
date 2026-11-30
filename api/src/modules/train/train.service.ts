import type { Request, Response } from "express";
import type { Train } from "./train.model.ts";

const loadAllTrains = async():Promise<Train[]>=>{
    return fakeTrains
}

export default {
    loadAllTrains
}

const fakeTrains:Train[] = [
  {
    _id: "train_001",
    name: "Subarna Express",
    number: "701",
    origin: "Dhaka",
    destination: "Chattogram",
    departureTime: "2026-12-01T07:00:00",
    arrivalTime: "2026-12-01T13:00:00",
    timezone: "Asia/Dhaka",
    fare: {
      amountMinor: 45000,
      currency: "BDT",
    },
    capacity: 100,
    confirmedCount: 65,
    createdAt: "2026-11-30T10:00:00",
    updatedAt: "2026-11-30T10:00:00",
  },
  {
    _id: "train_002",
    name: "Sonar Bangla Express",
    number: "787",
    origin: "Dhaka",
    destination: "Chattogram",
    departureTime: "2026-12-01T16:30:00",
    arrivalTime: "2026-12-01T22:40:00",
    timezone: "Asia/Dhaka",
    fare: {
      amountMinor: 60000,
      currency: "BDT",
    },
    capacity: 100,
    confirmedCount: 80,
    createdAt: "2026-11-30T10:00:00",
    updatedAt: "2026-11-30T10:00:00",
  },
  {
    _id: "train_003",
    name: "Parabat Express",
    number: "709",
    origin: "Dhaka",
    destination: "Sylhet",
    departureTime: "2026-12-01T06:20:00",
    arrivalTime: "2026-12-01T13:00:00",
    timezone: "Asia/Dhaka",
    fare: {
      amountMinor: 35000,
      currency: "BDT",
    },
    capacity: 100,
    confirmedCount: 45,
    createdAt: "2026-11-30T10:00:00",
    updatedAt: "2026-11-30T10:00:00",
  },
];