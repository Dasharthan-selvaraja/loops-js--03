let check = 0;
let online = true;

while (online) {
check++;
 
const isUp = Math.random() > 0.3; // 70% chance server is up

if (isUp) {
console.log("Check " + check + ": Server is ONLINE");
} 
else {
console.log("Check " + check + ": Server is OFFLINE!"); online = false;
}

}
console.log("Monitoring stopped after " + check + " checks.");