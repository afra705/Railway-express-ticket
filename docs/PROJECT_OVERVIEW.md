# Project Overview

## Purpose

A web application that lets passengers search for trains, check availability, choose
seats, pay, and receive a ticket. Inspired by Bangladesh Railway; independent of it.

## Users and roles

| Role | Primary job |
|---|---|
| Passenger | Self-service booking and viewing own bookings |
| Operator | Counter staff: maintains trains/classes and books for passengers |
| Admin | Platform and user management |

Passengers are the primary user. Operator and admin surfaces exist to support them,
not as separate products.

## Core flows

### Passenger

1. Create an account or sign in.
2. Search by origin station, destination station, and date.
3. Compare trains, classes, fares, and availability.
4. Select a class: pick seats (seat-level class) or choose a quantity (capacity class).
5. Pay through a simulated gateway. Seats are locked for the duration of the attempt.
6. Receive a confirmed ticket with a booking reference, plus an email if one is on file.

### Operator

1. Sign in with the operator role.
2. Maintain trains, routes, classes, fares, and seat counts (max 100 per class).
3. Book on behalf of an existing account or a guest record.
4. Look up and verify bookings.

### Admin

1. Manage users and roles.
2. Maintain platform-wide oversight.

## Domain vocabulary

- **Station** - a point on the network, using real names and geography.
- **Route** - the ordered stations a train serves.
- **Train** - a service running a route.
- **Class** - a travel class with its own fare and inventory strategy.
- **Seat** - an individually assigned place; exists only in seat-level classes.
- **Booking** - one reference covering one or more passengers.
- **Ticket** - the per-passenger entitlement inside a booking.
- **Payment** - the simulated transaction that confirms a booking.

## What this system is not

- Not an official BR channel; no integration with BR systems.
- No real money movement.
- No cancellation, refunds, or wishlist in the MVP.
- No quota categories (student, women, freedom fighter, and similar).
