let cart = [
    {name: "battery", price:20000, qty:2, discountPercent: 10},
    {name:"cable", price:1500, qty:3 , discountPercent:0},
    {name: "inverter", price:80000, qty:1, discountPercent:5},
];

let grandTotal = 0;

for (let i =0; i <cart.length; i++ ){
    let item = cart[i];
    let subtotal = item.price * item.qty;
    let discount = (subtotal * item.discountPercent) / 100;
    let finalPrice = subtotal - discount;

    console.log(item.name + ": subtotal" + subtotal + ", discount " + discount + ", pay" + finalPrice);
    grandTotal = grandTotal + finalPrice;
}
console.log("grand total: rs." + grandTotal);