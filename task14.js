let tables = [
    {Number: 1, occupied:true},
    {Number: 2, occupied:false},
    {Number: 3, occupied:false},
    {Number: 4, occupied:true},
    {Number: 5, occupied:false},
];

let freeCount = 0;

for (let i = 0; i < tables.length; i++){

    if (tables[i].occupied){
        console.log("table " + tables[i].Number + ": occupied");
    }else {
        console.log("table " + tables[i].Number + ": available");
        freeCount++;
    }
}
console.log("free tables:", freeCount);