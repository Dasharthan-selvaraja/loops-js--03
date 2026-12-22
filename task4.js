// let bookedSeats = [3,5,7,11,19,21,23,25,27,35,45,49];
// for (let seat = 1; seat <= 50; seat++){
//     if(bookedSeats.includes(seat)){
//         console.log("seat" + seat + ": booked" );
//     }else {
//         console.log("seat " + ": available");
//     }
// }


/**
 * Kalmunai → Colombo Long Trip Bus Reservation System
 * ----------------------------------------------------
 * Business logic in plain JavaScript (works in Node.js and in the browser).
 *
 * Logic 1: Bus Selection -> selectBus()
 * Logic 2: Travel Date -> validateTravelDate()
 * Logic 3: Booking Time (6 PM) -> isBookingOpen()
 * Logic 4: Seat Availability -> getSeatMap()
 * Logic 5: Seat Booking (hold) -> holdSeat()
 * Logic 6: Payment & Ticket -> makePayment()
 *
 * Run the demo: node bus-reservation.js
 */
// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------
const ROUTE = "Kalmunai → Colombo";
const BUS_TYPES = {
 NORMAL: { code: "NORMAL", name: "Normal Bus", totalSeats: 54, price: 3000 },
 MINI: { code: "MINI", name: "Mini Bus", totalSeats: 30, price: 2500 },
};
const BOOKING_CLOSE_HOUR = 18; // 6:00 PM
const SEAT_HOLD_MINUTES = 10; // seat stays reserved this long while the customer pays
const SEAT_STATUS = {
 AVAILABLE: "AVAILABLE", // seat not booked yet
 HELD: "HELD", // seat in booking process (Not Available to others)
 BOOKED: "BOOKED", // payment successful, seat confirmed
};
// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
class BookingError extends Error {
 constructor(code, message) {
 super(message);
 this.name = "BookingError";
 this.code = code;
 }
}
/** Date -> "YYYY-MM-DD" using the computer's local time zone. */
function toDateKey(date) {
 const y = date.getFullYear();
 const m = String(date.getMonth() + 1).padStart(2, "0");
 const d = String(date.getDate()).padStart(2, "0");
 return `${y}-${m}-${d}`;
}
/** "YYYY-MM-DD" -> true if it is a real calendar date. */
function isRealDate(dateKey) {
 if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false;
 const [y, m, d] = dateKey.split("-").map(Number);
 const dt = new Date(y, m - 1, d);
 return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}
function formatRs(amount) {
 return "Rs. " + amount.toLocaleString("en-LK");
}
/**
 * Demo payment gateway. Replace this with your real gateway (PayHere, card, bank etc.).
 * It must return a Promise of { success, transactionId?, message }.
 */
async function mockPaymentGateway({ amount, paymentDetails }) {
 await new Promise((r) => setTimeout(r, 200)); // pretend network call
 if (paymentDetails && paymentDetails.simulateFailure) {
 return { success: false, message: "Card declined" };

  }
 return {
 success: true,
 transactionId: "TXN" + Date.now().toString(36).toUpperCase(),
 message: `Paid ${formatRs(amount)}`,
 };
}
// ---------------------------------------------------------------------------
// Reservation System
// ---------------------------------------------------------------------------
class BusReservationSystem {
 /**
 * @param {object} options
 * @param {Function} options.paymentGateway async ({amount, paymentDetails}) => {success, transactionId,
message}
 * @param {Function} options.clock () => Date (inject a fixed time for testing)
 */
 constructor({ paymentGateway = mockPaymentGateway, clock = () => new Date() } = {}) {
 this.paymentGateway = paymentGateway;
 this.clock = clock;
 this.trips = new Map(); // "NORMAL|2026-12-25" -> Map(seatNo -> seat)
 this.holds = new Map(); // holdId -> hold
 this.bookings = new Map(); // bookingId -> ticket
 this.holdCounter = 0;
 this.bookingCounter = 0;
 }
 // ---------------- Logic 1: Bus Selection ----------------
 getBusOptions() {
 return Object.values(BUS_TYPES).map((b) => ({
 busType: b.code,
 name: b.name,
 totalSeats: b.totalSeats,
 ticketPrice: b.price,
 priceDisplay: formatRs(b.price),
 route: ROUTE,
 }));
 }
 selectBus(busType) {
 const bus = BUS_TYPES[String(busType || "").toUpperCase()];
 if (!bus) {
 throw new BookingError("INVALID_BUS", "Please select Normal Bus or Mini Bus.");
 }
 return { ...bus, priceDisplay: formatRs(bus.price), route: ROUTE };
 }
 // ---------------- Logic 2: Travel Date ----------------
 /** Only today or a future date is allowed. */
 validateTravelDate(travelDate) {
 if (!isRealDate(travelDate)) {
 throw new BookingError("INVALID_DATE", "Travel date must be in YYYY-MM-DD format.");
 }
 const today = toDateKey(this.clock());
 if (travelDate < today) {
 throw new BookingError("PAST_DATE", "Past dates cannot be selected. Please choose today or a later date.");
 }
 return travelDate;
 }
 /** Use this as the `min` value of an <input type="date"> so past dates can't be picked. */
 getMinTravelDate() {
 return toDateKey(this.clock());
 }
 // ---------------- Logic 3: Booking Time ----------------
 /** Booking is open every day only until 6:00 PM. */
 isBookingOpen() {
 const now = this.clock();
 return now.getHours() < BOOKING_CLOSE_HOUR;
 }
 assertBookingOpen() {
 if (!this.isBookingOpen()) {
    throw new BookingError(
 "BOOKING_CLOSED",
 "Booking is closed for today (open until 6:00 PM). Please try again tomorrow."
 );
 }
 }
 // ---------------- Logic 4: Seat Availability ----------------
 _getTrip(busType, travelDate) {
 const key = `${busType}|${travelDate}`;
 if (!this.trips.has(key)) {
 const seats = new Map();
 for (let n = 1; n <= BUS_TYPES[busType].totalSeats; n++) {
 seats.set(n, { seatNo: n, status: SEAT_STATUS.AVAILABLE, holdId: null, bookingId: null });
 }
 this.trips.set(key, seats);
 }
 return this.trips.get(key);
 }
 /** Free seats whose hold time ran out (but never one whose payment is in progress). */
 _releaseExpiredHolds() {
 const now = this.clock().getTime();
 for (const hold of this.holds.values()) {
 if (hold.status === "ACTIVE" && !hold.paymentInProgress && hold.expiresAt <= now) {
 this._releaseHold(hold, "EXPIRED");
 }
 }
 }
 _releaseHold(hold, reason) {
 const seat = this._getTrip(hold.busType, hold.travelDate).get(hold.seatNo);
 if (seat.status === SEAT_STATUS.HELD && seat.holdId === hold.holdId) {
 seat.status = SEAT_STATUS.AVAILABLE;
 seat.holdId = null;
 }
 hold.status = reason;
 }
 /** Returns every seat with available = true/false. HELD and BOOKED both show as Not Available. */
 getSeatMap(busType, travelDate) {
 const bus = this.selectBus(busType);
 this.validateTravelDate(travelDate);
 this._releaseExpiredHolds();
 const seats = [...this._getTrip(bus.code, travelDate).values()].map((s) => ({
 seatNo: s.seatNo,
 available: s.status === SEAT_STATUS.AVAILABLE,
 label: s.status === SEAT_STATUS.AVAILABLE ? "Available" : "Not Available",
 }));
 const availableCount = seats.filter((s) => s.available).length;
 return { busType: bus.code, busName: bus.name, travelDate, totalSeats: bus.totalSeats, availableCount,
seats };
 }
 getAvailableSeatNumbers(busType, travelDate) {
 return this.getSeatMap(busType, travelDate).seats.filter((s) => s.available).map((s) => s.seatNo);
 }
 // ---------------- Logic 5: Seat Booking ----------------
 /**
 * Customer selects an available seat. The seat is HELD for SEAT_HOLD_MINUTES
 * so nobody else can take it while this customer pays.
 */
 holdSeat({ busType, travelDate, seatNo, passengerName }) {
 const bus = this.selectBus(busType); // Logic 1
 this.validateTravelDate(travelDate); // Logic 2
 this.assertBookingOpen(); // Logic 3
 if (!passengerName || !String(passengerName).trim()) {
 throw new BookingError("NAME_REQUIRED", "Passenger name is required.");
 }
 seatNo = Number(seatNo);
 if (!Number.isInteger(seatNo) || seatNo < 1 || seatNo > bus.totalSeats) {
 throw new BookingError("INVALID_SEAT", `Seat number must be between 1 and ${bus.totalSeats}.`);
 }
 this._releaseExpiredHolds();
 const seat = this._getTrip(bus.code, travelDate).get(seatNo); // Logic 4
 if (seat.status !== SEAT_STATUS.AVAILABLE) {
 throw new BookingError("SEAT_NOT_AVAILABLE", `Seat ${seatNo} is not available. Please choose another seat.`);
 }
 const holdId = "H" + String(++this.holdCounter).padStart(5, "0");
 const hold = {
 holdId,
 busType: bus.code,
 travelDate,
 seatNo,
 passengerName: String(passengerName).trim(),
 amount: bus.price,
 expiresAt: this.clock().getTime() + SEAT_HOLD_MINUTES * 60 * 1000,
 status: "ACTIVE",
 paymentInProgress: false,
 };
 seat.status = SEAT_STATUS.HELD;
 seat.holdId = holdId;
 this.holds.set(holdId, hold);
 return {
 holdId,
 seatNo,
 amount: bus.price,
 amountDisplay: formatRs(bus.price),
 expiresAt: new Date(hold.expiresAt),
 message: `Seat ${seatNo} reserved for ${SEAT_HOLD_MINUTES} minutes. Please complete the payment.`,
 };
 }
 /** Customer cancels before paying – the seat becomes available again. */
 cancelHold(holdId) {
 const hold = this.holds.get(holdId);
 if (hold && hold.status === "ACTIVE" && !hold.paymentInProgress) this._releaseHold(hold, "CANCELLED");
 }
 // ---------------- Logic 6: Payment & Ticket ----------------
 async makePayment(holdId, paymentDetails = {}) {
 this._releaseExpiredHolds();
 const hold = this.holds.get(holdId);
 if (!hold) throw new BookingError("HOLD_NOT_FOUND", "Booking not found. Please select a seat again.");
 if (hold.status === "EXPIRED") throw new BookingError("HOLD_EXPIRED", "Seat reservation time expired. Please select a seat again.");
 if (hold.status !== "ACTIVE") throw new BookingError("HOLD_CLOSED", "This booking is already completed or cancelled.");
 if (hold.paymentInProgress) throw new BookingError("PAYMENT_IN_PROGRESS", "Payment is already in progress.");
 hold.paymentInProgress = true;
 let result;
 try {
 result = await this.paymentGateway({ amount: hold.amount, paymentDetails });
 } catch (err) {
 result = { success: false, message: err.message || "Payment error" };
 }
 hold.paymentInProgress = false;
 // Payment Failed -> no ticket, seat released
 if (!result || !result.success) {
 this._releaseHold(hold, "PAYMENT_FAILED");
 return {
 success: false,
 ticket: null,
 message: `Payment failed: ${(result && result.message) || "Unknown error"}. No ticket generated. Seat ${hold.seatNo} released.`,
 };
 }
 // Payment Successful -> confirm seat, generate ticket
 const seat = this._getTrip(hold.busType, hold.travelDate).get(hold.seatNo);
 seat.status = SEAT_STATUS.BOOKED;
 seat.holdId = null;
 hold.status = "CONFIRMED";
 const bookingId = `KC-${hold.travelDate.replace(/-/g, "")}-${String(++this.bookingCounter).padStart(4, "0")}`;
 seat.bookingId = bookingId;
 const ticket = {
 bookingId,
 passengerName: hold.passengerName,
 busType: BUS_TYPES[hold.busType].name,
 route: ROUTE,
 seatNumber: hold.seatNo,
 travelDate: hold.travelDate,
 amount: hold.amount,
 amountDisplay: formatRs(hold.amount),
 transactionId: result.transactionId,
 bookedAt: this.clock().toISOString(),
 };
 this.bookings.set(bookingId, ticket);
 return { success: true, ticket, message: "Payment successful. Booking confirmed." };
 }
 getTicket(bookingId) {
 return this.bookings.get(bookingId) || null;
 }
 static formatTicket(t) {
 const line = "=".repeat(40);
 return [
 line,
 " BUS TICKET - " + ROUTE,
 line,
 `Booking ID : ${t.bookingId}`,
 `Passenger Name : ${t.passengerName}`,
 `Bus Type : ${t.busType}`,
 `Seat Number : ${t.seatNumber}`,
 `Travel Date : ${t.travelDate}`,
 `Amount : ${t.amountDisplay}`,
 `Transaction ID : ${t.transactionId}`,
 line,
 ].join("\n");
 }
}
// ---------------------------------------------------------------------------
// Export (Node.js) / global (browser)
// ---------------------------------------------------------------------------
if (typeof module !== "undefined" && module.exports) {
 module.exports = { BusReservationSystem, BookingError, BUS_TYPES, SEAT_STATUS, ROUTE, mockPaymentGateway };
} else if (typeof window !== "undefined") {
 window.BusReservationSystem = BusReservationSystem;
 window.BookingError = BookingError;
}
// ---------------------------------------------------------------------------
// Demo – runs only with: node bus-reservation.js
// ---------------------------------------------------------------------------
async function demo() {
 let fakeNow = new Date(2026, 11, 22, 10, 0); // 22 Dec 2026, 10:00 AM
 const system = new BusReservationSystem({ clock: () => fakeNow });
 const show = (title) => console.log("\n--- " + title + " ---");
 const tryIt = async (fn) => {
 try { return await fn(); } catch (e) { console.log(`[X] [${e.code}] ${e.message}`); }
 };
 show("Logic 1: Bus options");
 console.table(system.getBusOptions());
 show("Logic 2: Past date");
 await tryIt(() => system.validateTravelDate("2026-12-20"));
 console.log("Min selectable date:", system.getMinTravelDate());
 show("Logic 4: Seat availability (Normal Bus, 25 Dec)");
 let map = system.getSeatMap("NORMAL", "2026-12-25");
 console.log(`Available: ${map.availableCount}/${map.totalSeats}`);
 show("Logic 5: Customer A selects seat 12");
 const holdA = system.holdSeat({ busType: "NORMAL", travelDate: "2026-12-25", seatNo: 12, passengerName:
    "Ahamed" });
 console.log(holdA.message);
 show("Customer B tries seat 12 while A is paying");
 await tryIt(() => system.holdSeat({ busType: "NORMAL", travelDate: "2026-12-25", seatNo: 12, passengerName:
"Kumar" }));
 show("Logic 6: Customer A pays (success)");
 const payA = await system.makePayment(holdA.holdId, { method: "CARD" });
 console.log(payA.message);
 console.log(BusReservationSystem.formatTicket(payA.ticket));
 show("Customer C: Mini Bus seat 5, payment FAILS");
 const holdC = system.holdSeat({ busType: "MINI", travelDate: "2026-12-25", seatNo: 5, passengerName:
"Fathima" });
 const payC = await system.makePayment(holdC.holdId, { simulateFailure: true });
 console.log(payC.message, "| Ticket:", payC.ticket);
 console.log("Mini Bus seat 5 available again?", system.getAvailableSeatNumbers("MINI", "2026-12-25").
includes(5));
 show("Booked seat 12 after confirmation");
 map = system.getSeatMap("NORMAL", "2026-12-25");
 console.log(`Seat 12: ${map.seats[11].label} | Available: ${map.availableCount}/${map.totalSeats}`);
 show("Hold expires after 10 minutes without payment");
 const holdD = system.holdSeat({ busType: "MINI", travelDate: "2026-12-26", seatNo: 1, passengerName: "Ravi"
});
 fakeNow = new Date(fakeNow.getTime() + 11 * 60 * 1000);
 await tryIt(() => system.makePayment(holdD.holdId));
 show("Logic 3: Try to book at 6:15 PM");
 fakeNow = new Date(2026, 11, 22, 18, 15);
 console.log("Booking open?", system.isBookingOpen());
 await tryIt(() => system.holdSeat({ busType: "NORMAL", travelDate: "2026-12-25", seatNo: 20, passengerName:
"Nimal" }));
}
if (typeof require !== "undefined" && typeof module !== "undefined" && require.main === module) {
 demo();
}