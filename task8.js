
let statuses = ["placed", "packed", "shipped", "out for delivery", "delivered"];
let i = 0;

while (true) {
    let current = statuses[i];
    console.log("order status: " + current);

    if (current === "delivered") {
        console.log("order completed");
        break;
    }
    i++;
}