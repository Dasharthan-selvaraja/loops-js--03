let vehicle = {number: "car-123", type: "lorry", capacityKg:5000, active:true};

console.log("key");
for (let key in vehicle){
    console.log(key);
}

console.log("value");
for (let key in vehicle){
    console.log(vehicle[key]);
}

console.log("key:value");
for (let key in vehicle){
    console.log(key + ":" + vehicle[key]);
}