let capacity = 40;
let booked =0 ;

while(booked < capacity){
    booked++;
    console.log("seat " + booked + " booked. reamainig: " + (capacity-booked));

}

console.log("bus is full. booking closed.");