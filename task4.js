let bookedSeats = [3,5,7,11,19,21,23,25,27,35,45,49];
for (let seat = 1; seat <= 50; seat++){
    if(bookedSeats.includes(seat)){
        console.log("seat" + seat + ": booked" );
    }else {
        console.log("seat " + ": available");
    }
}