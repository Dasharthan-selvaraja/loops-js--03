let products = [
    {name: "battery 12v", qty: 25},
    {name: "inverter 3kw", qty: 4},
    {name: "solar", qty: 60},
    {name: "cable", qty: 7},
];

let lowLimit = 10;
let totalqty = 0;

for (let i = 0; i < products.length; i++) {
    let p = products[i];
    totalqty = totalqty + p.qty;

    if (p.qty < lowLimit) {
        console.log(p.name + ": " + p.qty + "LOW STOCK");
    } else {
        console.log(p.name + ": " + p.qty);
    }
}
console.log("total quantity: " + totalqty);